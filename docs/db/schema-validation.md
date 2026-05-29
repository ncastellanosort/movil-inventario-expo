# Schema Validation Report

## Validated: 2026-05-27

## Tables

| Table | Status | Notes |
|-------|--------|-------|
| profiles | OK | user_id FK→auth.users with ON DELETE CASCADE. Role CHECK constraint correct. |
| clients | OK | Scoped to user_id. All required fields present. |
| products | OK | price CHECK >= 0, stock CHECK >= 0. Admin-only creation enforced via RLS. |
| invoices | OK | status CHECK covers pending/paid/cancelled. total CHECK >= 0. |
| invoice_items | OK | CASCADE delete from invoices. RESTRICT delete from products (prevents orphaned references). |

## Relationships

- profiles → clients: 1:N via user_id ✓
- profiles → invoices: 1:N via user_id ✓
- clients → invoices: 1:N via client_id ✓
- invoices → invoice_items: 1:N via invoice_id ✓
- products → invoice_items: 1:N via product_id ✓

## Indexes

| Index | Purpose | Adequate? |
|-------|---------|-----------|
| idx_invoices_user_id_created_at | Dashboard: list invoices, revenue over time | Yes |
| idx_invoice_items_invoice_id | Invoice detail: fetch line items | Yes |
| idx_invoice_items_product_id | Dashboard: top products aggregation | Yes |
| idx_clients_user_id | Client list per user | Yes |
| idx_products_user_id | Product filtering | Yes |

## RLS Policies

All tables have RLS enabled. Policies verified:
- profiles: users read own ✓
- clients: full CRUD for owner ✓
- products: read all, write admin-only ✓
- invoices: full CRUD for owner ✓
- invoice_items: CRUD scoped to invoice ownership ✓

## Stored Procedures

- `get_top_products(p_user_id UUID)`: Aggregates invoice_items joined with invoices for the given user. Returns top 10 by revenue. Correct.
- `get_revenue_over_time(p_user_id UUID, p_period TEXT)`: Groups invoice totals by week/month/year. Correct.

## Recommendation

Schema is production-ready. No changes needed.
