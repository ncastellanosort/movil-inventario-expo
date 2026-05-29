# Database Schema

## Overview

All tables live in the `public` schema within Supabase PostgreSQL. Multi-tenancy is achieved by scoping rows to `user_id` via RLS policies.

---

## Table: `profiles`

Stores application-level user metadata. Linked 1:1 with Supabase Auth users.

| Column      | Type                     | Constraints                |
|-------------|--------------------------|----------------------------|
| id          | uuid                     | PK, DEFAULT uuid_generate_v4() |
| user_id     | uuid                     | UNIQUE, NOT NULL, FK → auth.users(id) |
| name        | text                     | NOT NULL                   |
| role        | text                     | NOT NULL, DEFAULT 'user', CHECK (role IN ('admin', 'user')) |
| created_at  | timestamptz              | NOT NULL, DEFAULT now()    |

**Index:** `idx_profiles_user_id` on `(user_id)`

**RLS Policies:**
- `SELECT` — authenticated users can read their own profile
- `INSERT` — service_role only (backend uses service_role key for registration)
- `UPDATE` — users can update their own `name`

---

## Table: `clients`

Customer/client records scoped per user.

| Column      | Type                     | Constraints                |
|-------------|--------------------------|----------------------------|
| id          | uuid                     | PK, DEFAULT uuid_generate_v4() |
| user_id     | uuid                     | NOT NULL, FK → profiles(user_id) |
| name        | text                     | NOT NULL                   |
| email       | text                     |                            |
| phone       | text                     |                            |
| address     | text                     |                            |
| created_at  | timestamptz              | NOT NULL, DEFAULT now()    |

**Indexes:**
- `idx_clients_user_id` on `(user_id)`
- `idx_clients_name_trgm` — GIN trigram index on `name` for fuzzy search

**RLS Policies:**
- `SELECT` — users see only their own clients
- `INSERT` — users can insert with their own `user_id`
- `UPDATE` — users can update only their own clients
- `DELETE` — users can delete only their own clients

---

## Table: `products`

Products catalog. Shared visibility within a user's scope; only admins can create.

| Column      | Type                     | Constraints                |
|-------------|--------------------------|----------------------------|
| id          | uuid                     | PK, DEFAULT uuid_generate_v4() |
| user_id     | uuid                     | NOT NULL, FK → profiles(user_id) |
| name        | text                     | NOT NULL                   |
| description | text                     |                            |
| price       | numeric(12,2)            | NOT NULL, CHECK (price >= 0) |
| stock       | integer                  | NOT NULL, DEFAULT 0, CHECK (stock >= 0) |
| created_at  | timestamptz              | NOT NULL, DEFAULT now()    |

**Indexes:**
- `idx_products_user_id` on `(user_id)`
- `idx_products_name_trgm` — GIN trigram index on `name`

**RLS Policies:**
- `SELECT` — all authenticated users see products for their `user_id`
- `INSERT` — only admins (profile.role = 'admin')
- `UPDATE` — only admins
- `DELETE` — only admins

---

## Table: `invoices`

Sales invoices. One invoice belongs to one client; can have many line items.

| Column      | Type                     | Constraints                |
|-------------|--------------------------|----------------------------|
| id          | uuid                     | PK, DEFAULT uuid_generate_v4() |
| user_id     | uuid                     | NOT NULL, FK → profiles(user_id) |
| client_id   | uuid                     | NOT NULL, FK → clients(id) ON DELETE RESTRICT |
| total       | numeric(12,2)            | NOT NULL, DEFAULT 0        |
| status      | text                     | NOT NULL, DEFAULT 'pending', CHECK (status IN ('pending', 'paid', 'cancelled')) |
| created_at  | timestamptz              | NOT NULL, DEFAULT now()    |

**Indexes:**
- `idx_invoices_user_id` on `(user_id)`
- `idx_invoices_client_id` on `(client_id)`
- `idx_invoices_status` on `(status)`
- `idx_invoices_created_at` on `(created_at)`

**RLS Policies:**
- `SELECT` — users see only their own invoices
- `INSERT` — users can insert with their own `user_id`
- `UPDATE` — users can update status on their own invoices
- `DELETE` — only admins can delete invoices

---

## Table: `invoice_items`

Line items within an invoice. Always accessed through the parent invoice.

| Column      | Type                     | Constraints                |
|-------------|--------------------------|----------------------------|
| id          | uuid                     | PK, DEFAULT uuid_generate_v4() |
| invoice_id  | uuid                     | NOT NULL, FK → invoices(id) ON DELETE CASCADE |
| product_id  | uuid                     | NOT NULL, FK → products(id) ON DELETE RESTRICT |
| quantity    | integer                  | NOT NULL, CHECK (quantity > 0) |
| unit_price  | numeric(12,2)            | NOT NULL, CHECK (unit_price >= 0) |
| subtotal    | numeric(12,2)            | NOT NULL, CHECK (subtotal >= 0) |

**Indexes:**
- `idx_invoice_items_invoice_id` on `(invoice_id)`
- `idx_invoice_items_product_id` on `(product_id)`

**RLS Policies:**
- `SELECT` — users see items for invoices they own (join on invoices.user_id)
- `INSERT` — users can insert for invoices they own
- `UPDATE` — not allowed (invoice items are immutable after creation)
- `DELETE` — only via CASCADE from invoice deletion

---

## Entity Relationship Diagram

```
auth.users (Supabase managed)
    │
    │ 1:1
    ▼
profiles ──────────────────────────────────────┐
    │ user_id (unique)                         │
    │                                           │
    │ 1:N                                      │ 1:N
    ▼                                           ▼
clients                                     products
    │                                           │
    │ 1:N                                       │ (referenced by)
    ▼                                           │
invoices ───────────────────────────────────┐  │
    │                                       │  │
    │ 1:N (CASCADE delete)                  │  │
    ▼                                       │  │
invoice_items ── product_id ────────────────┘──┘
```

---

## RLS Policy SQL

```sql
-- profiles
CREATE POLICY "Users read own profile" ON profiles
  FOR SELECT USING (auth.uid() = user_id);

-- clients
CREATE POLICY "Users read own clients" ON clients
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users insert own clients" ON clients
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own clients" ON clients
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users delete own clients" ON clients
  FOR DELETE USING (auth.uid() = user_id);

-- products
CREATE POLICY "Users read products" ON products
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins insert products" ON products
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'admin')
  );

-- invoices
CREATE POLICY "Users read own invoices" ON invoices
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users insert own invoices" ON invoices
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- invoice_items
CREATE POLICY "Users read own invoice items" ON invoice_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
      AND invoices.user_id = auth.uid()
    )
  );
```
