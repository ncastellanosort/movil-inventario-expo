# Dashboard Data Contracts

All dashboard endpoints require `admin` role. Data is aggregated from the admin's own records (scoped by `user_id`).

---

## 1. Summary (`GET /dashboard/summary`)

### Request Query Params

| Param  | Type   | Default | Options                              |
|--------|--------|---------|--------------------------------------|
| period | string | `year`  | `today`, `week`, `month`, `year`     |

### Response Shape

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

### Backend Pydantic Schemas

```python
from pydantic import BaseModel
from decimal import Decimal
from datetime import datetime

class PeriodInfo(BaseModel):
    start: datetime
    end: datetime

class DashboardSummaryResponse(BaseModel):
    total_clients: int
    total_products: int
    total_invoices: int
    total_revenue: Decimal
    pending_invoices: int
    period: PeriodInfo
```

### SQL Query

```sql
SELECT
    COALESCE(
        (SELECT COUNT(*) FROM clients WHERE user_id = :uid
         AND created_at BETWEEN :start AND :end), 0
    ) AS total_clients,
    COALESCE(
        (SELECT COUNT(*) FROM products WHERE user_id = :uid), 0
    ) AS total_products,
    COALESCE(
        (SELECT COUNT(*) FROM invoices WHERE user_id = :uid
         AND created_at BETWEEN :start AND :end), 0
    ) AS total_invoices,
    COALESCE(
        (SELECT SUM(total) FROM invoices WHERE user_id = :uid
         AND created_at BETWEEN :start AND :end
         AND status != 'cancelled'), 0
    ) AS total_revenue,
    COALESCE(
        (SELECT COUNT(*) FROM invoices WHERE user_id = :uid
         AND status = 'pending'), 0
    ) AS pending_invoices;
```

---

## 2. Top Products (`GET /dashboard/top-products`)

### Request Query Params

| Param  | Type   | Default | Options                          |
|--------|--------|---------|----------------------------------|
| limit  | int    | 5       | 1–20                             |
| period | string | `month` | `month`, `year`                  |

### Response Shape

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

### Backend Pydantic Schemas

```python
class TopProductEntry(BaseModel):
    product_id: UUID
    product_name: str
    total_quantity: int
    total_revenue: Decimal

class TopProductsResponse(BaseModel):
    products: list[TopProductEntry]
    period: PeriodInfo
```

### SQL Query

```sql
SELECT
    ii.product_id,
    p.name AS product_name,
    SUM(ii.quantity) AS total_quantity,
    SUM(ii.subtotal) AS total_revenue
FROM invoice_items ii
JOIN products p ON p.id = ii.product_id
JOIN invoices i ON i.id = ii.invoice_id
WHERE i.user_id = :uid
  AND i.created_at BETWEEN :start AND :end
  AND i.status != 'cancelled'
GROUP BY ii.product_id, p.name
ORDER BY total_quantity DESC
LIMIT :limit;
```

---

## 3. Revenue Over Time (`GET /dashboard/revenue-over-time`)

### Request Query Params

| Param       | Type   | Default | Options                |
|-------------|--------|---------|------------------------|
| period      | string | `month` | `week`, `month`, `year`|
| granularity | string | `day`   | `day`, `week`, `month` |

### Response Shape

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

### Backend Pydantic Schemas

```python
class RevenueDataPoint(BaseModel):
    date: date
    revenue: Decimal
    invoice_count: int

class RevenueOverTimeResponse(BaseModel):
    data: list[RevenueDataPoint]
    period: PeriodInfo
```

### SQL Query (daily granularity)

```sql
SELECT
    DATE(i.created_at) AS date,
    SUM(i.total) AS revenue,
    COUNT(i.id) AS invoice_count
FROM invoices i
WHERE i.user_id = :uid
  AND i.created_at BETWEEN :start AND :end
  AND i.status != 'cancelled'
GROUP BY DATE(i.created_at)
ORDER BY date ASC;
```

### SQL Query (weekly granularity)

```sql
SELECT
    DATE_TRUNC('week', i.created_at)::date AS date,
    SUM(i.total) AS revenue,
    COUNT(i.id) AS invoice_count
FROM invoices i
WHERE i.user_id = :uid
  AND i.created_at BETWEEN :start AND :end
  AND i.status != 'cancelled'
GROUP BY DATE_TRUNC('week', i.created_at)
ORDER BY date ASC;
```

### SQL Query (monthly granularity)

```sql
SELECT
    DATE_TRUNC('month', i.created_at)::date AS date,
    SUM(i.total) AS revenue,
    COUNT(i.id) AS invoice_count
FROM invoices i
WHERE i.user_id = :uid
  AND i.created_at BETWEEN :start AND :end
  AND i.status != 'cancelled'
GROUP BY DATE_TRUNC('month', i.created_at)
ORDER BY date ASC;
```

---

## Period Calculation (Backend Utility)

```python
from datetime import datetime, timedelta

def get_period_range(period: str) -> tuple[datetime, datetime]:
    now = datetime.utcnow()
    end = now.replace(hour=23, minute=59, second=59, microsecond=999999)

    if period == "today":
        start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    elif period == "week":
        start = end - timedelta(days=7)
    elif period == "month":
        start = end - timedelta(days=30)
    elif period == "year":
        start = end - timedelta(days=365)
    else:
        start = end - timedelta(days=30)

    return start, end
```

---

## TypeScript Types (Frontend)

```ts
// src/application/dto/DashboardSummaryDTO.ts
export interface DashboardSummaryDTO {
  totalClients: number;
  totalProducts: number;
  totalInvoices: number;
  totalRevenue: number;
  pendingInvoices: number;
  period: PeriodInfo;
}

export interface TopProductDTO {
  productId: string;
  productName: string;
  totalQuantity: number;
  totalRevenue: number;
}

export interface RevenueDataPointDTO {
  date: string;
  revenue: number;
  invoiceCount: number;
}

export interface PeriodInfo {
  start: string;
  end: string;
}
```
