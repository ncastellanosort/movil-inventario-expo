export interface DashboardSummary {
  total_revenue: number;
  total_invoices: number;
  pending_invoices: number;
  total_clients: number;
  total_products: number;
  period: { start: string; end: string };
}

export interface TopProduct {
  product_id: string;
  product_name: string;
  total_quantity: number;
  total_revenue: number;
}

export interface RevenuePoint {
  date: string;
  revenue: number;
  invoice_count: number;
}

export interface IDashboardRepository {
  getSummary(period?: string): Promise<DashboardSummary>;
  getTopProducts(period?: string, limit?: number): Promise<TopProduct[]>;
  getRevenueOverTime(period?: string, granularity?: string): Promise<RevenuePoint[]>;
}
