# API Contracts

Base URL: `http://<host>:8000/api/v1`

All authenticated endpoints require:
```
Authorization: Bearer <supabase_access_token>
```

---

## Auth

### POST /auth/register

Register a new user. Creates both a Supabase Auth user and a `profiles` row.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securepass123",
  "name": "John Doe"
}
```

**Response 201:**
```json
{
  "user_id": "uuid",
  "access_token": "eyJhbG...",
  "token_type": "bearer",
  "profile": {
    "id": "uuid",
    "role": "user",
    "name": "John Doe"
  }
}
```

**Errors:** `409` email already registered, `422` validation error

---

### POST /auth/login

Authenticate an existing user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securepass123"
}
```

**Response 200:**
```json
{
  "access_token": "eyJhbG...",
  "token_type": "bearer",
  "profile": {
    "id": "uuid",
    "role": "user",
    "name": "John Doe"
  }
}
```

**Errors:** `401` invalid credentials

---

## Clients

### POST /clients

Create a client (scoped to the authenticated user).

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "name": "Acme Corp",
  "email": "contact@acme.com",
  "phone": "+573001234567",
  "address": "Calle 123 #45-67, Bogota"
}
```

**Response 201:**
```json
{
  "id": "uuid",
  "name": "Acme Corp",
  "email": "contact@acme.com",
  "phone": "+573001234567",
  "address": "Calle 123 #45-67, Bogota",
  "created_at": "2026-05-27T14:30:00Z"
}
```

---

### GET /clients

List all clients for the authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Query params:**
- `search` (optional) — search by name or email
- `skip` (default: 0)
- `limit` (default: 20, max: 100)

**Response 200:**
```json
{
  "items": [
    {
      "id": "uuid",
      "name": "Acme Corp",
      "email": "contact@acme.com",
      "phone": "+573001234567",
      "address": "Calle 123 #45-67, Bogota",
      "created_at": "2026-05-27T14:30:00Z"
    }
  ],
  "total": 1
}
```

---

## Products

### POST /products *(admin only)*

Create a product.

**Headers:** `Authorization: Bearer <token>` (role=admin)

**Request:**
```json
{
  "name": "Widget Pro",
  "description": "Professional grade widget",
  "price": 25000.00,
  "stock": 100
}
```

**Response 201:**
```json
{
  "id": "uuid",
  "name": "Widget Pro",
  "description": "Professional grade widget",
  "price": 25000.00,
  "stock": 100,
  "created_at": "2026-05-27T14:30:00Z"
}
```

**Errors:** `403` not admin

---

### GET /products

List all products.

**Headers:** `Authorization: Bearer <token>`

**Query params:**
- `search` (optional) — search by name
- `skip` (default: 0)
- `limit` (default: 20, max: 100)

**Response 200:**
```json
{
  "items": [
    {
      "id": "uuid",
      "name": "Widget Pro",
      "description": "Professional grade widget",
      "price": 25000.00,
      "stock": 100,
      "created_at": "2026-05-27T14:30:00Z"
    }
  ],
  "total": 1
}
```

---

## Invoices

### POST /invoices

Create an invoice with line items.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "client_id": "uuid",
  "items": [
    {
      "product_id": "uuid",
      "quantity": 2,
      "unit_price": 25000.00
    }
  ]
}
```

**Response 201:**
```json
{
  "id": "uuid",
  "client_id": "uuid",
  "total": 50000.00,
  "status": "pending",
  "items": [
    {
      "id": "uuid",
      "product_id": "uuid",
      "product_name": "Widget Pro",
      "quantity": 2,
      "unit_price": 25000.00,
      "subtotal": 50000.00
    }
  ],
  "created_at": "2026-05-27T14:30:00Z"
}
```

**Errors:** `404` client not found, `400` stock insufficient (validates stock in application layer)

---

### GET /invoices

List all invoices for the authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Query params:**
- `status` (optional) — `pending`, `paid`, `cancelled`
- `client_id` (optional) — filter by client
- `skip` (default: 0)
- `limit` (default: 20, max: 100)

**Response 200:**
```json
{
  "items": [
    {
      "id": "uuid",
      "client_id": "uuid",
      "client_name": "Acme Corp",
      "total": 50000.00,
      "status": "pending",
      "item_count": 2,
      "created_at": "2026-05-27T14:30:00Z"
    }
  ],
  "total": 1
}
```

---

### GET /invoices/{id}

Get a single invoice with line items.

**Headers:** `Authorization: Bearer <token>`

**Response 200:**
```json
{
  "id": "uuid",
  "client_id": "uuid",
  "client_name": "Acme Corp",
  "client_email": "contact@acme.com",
  "total": 50000.00,
  "status": "pending",
  "items": [
    {
      "id": "uuid",
      "product_id": "uuid",
      "product_name": "Widget Pro",
      "quantity": 2,
      "unit_price": 25000.00,
      "subtotal": 50000.00
    }
  ],
  "created_at": "2026-05-27T14:30:00Z"
}
```

**Errors:** `404` invoice not found or belongs to another user

---

## Dashboard

All dashboard endpoints require `admin` role.

### GET /dashboard/summary

Aggregated totals for the admin's account.

**Headers:** `Authorization: Bearer <token>` (role=admin)

**Response 200:**
```json
{
  "total_clients": 45,
  "total_products": 120,
  "total_invoices": 380,
  "total_revenue": 45250000.00,
  "pending_invoices": 23,
  "period": {
    "start": "2026-01-01T00:00:00Z",
    "end": "2026-12-31T23:59:59Z"
  }
}
```

**Query params:**
- `period` (optional) — `today`, `week`, `month`, `year` (default: `year`)

---

### GET /dashboard/top-products

Most sold products by quantity.

**Headers:** `Authorization: Bearer <token>` (role=admin)

**Query params:**
- `limit` (default: 5, max: 20)
- `period` (optional) — `month`, `year` (default: `month`)

**Response 200:**
```json
{
  "products": [
    {
      "product_id": "uuid",
      "product_name": "Widget Pro",
      "total_quantity": 150,
      "total_revenue": 3750000.00
    }
  ],
  "period": {
    "start": "2026-05-01T00:00:00Z",
    "end": "2026-05-31T23:59:59Z"
  }
}
```

---

### GET /dashboard/revenue-over-time

Revenue grouped by time bucket.

**Headers:** `Authorization: Bearer <token>` (role=admin)

**Query params:**
- `period` (optional) — `week`, `month`, `year` (default: `month`)
- `granularity` (optional) — `day`, `week`, `month` (default: `day`)

**Response 200:**
```json
{
  "data": [
    {
      "date": "2026-05-01",
      "revenue": 1250000.00,
      "invoice_count": 5
    },
    {
      "date": "2026-05-02",
      "revenue": 2300000.00,
      "invoice_count": 8
    }
  ],
  "period": {
    "start": "2026-05-01T00:00:00Z",
    "end": "2026-05-27T23:59:59Z"
  }
}
```

---

## Common Error Response Format

```json
{
  "detail": "Human-readable error message"
}
```

For validation errors (422):
```json
{
  "detail": [
    {
      "loc": ["body", "email"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

---

## HTTP Status Code Summary

| Code | Meaning                  |
|------|--------------------------|
| 200  | Success                  |
| 201  | Created                  |
| 400  | Bad request              |
| 401  | Unauthorized (no token)  |
| 403  | Forbidden (wrong role)   |
| 404  | Not found                |
| 409  | Conflict (duplicate)     |
| 422  | Validation error         |
