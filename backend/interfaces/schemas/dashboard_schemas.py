from pydantic import BaseModel


class PeriodInfo(BaseModel):
    start: str
    end: str


class DashboardSummaryResponse(BaseModel):
    total_revenue: float
    total_invoices: int
    pending_invoices: int
    total_clients: int
    total_products: int
    period: PeriodInfo


class TopProductEntry(BaseModel):
    product_id: str
    product_name: str
    total_quantity: int
    total_revenue: float


class TopProductsResponse(BaseModel):
    products: list[TopProductEntry]
    period: PeriodInfo


class RevenueDataPoint(BaseModel):
    date: str
    revenue: float
    invoice_count: int


class RevenueOverTimeResponse(BaseModel):
    data: list[RevenueDataPoint]
    period: PeriodInfo
