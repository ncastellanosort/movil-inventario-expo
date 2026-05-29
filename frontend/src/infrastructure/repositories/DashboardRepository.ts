import apiClient from "../api/api-client";
import { IDashboardRepository, DashboardSummary, TopProduct, RevenuePoint } from "../../domain/repositories/IDashboardRepository";

export class DashboardRepository implements IDashboardRepository {
  async getSummary(period: string = "month"): Promise<DashboardSummary> {
    const response = await apiClient.get("/dashboard/summary", { params: { period } });
    return response.data;
  }

  async getTopProducts(period: string = "month", limit: number = 5): Promise<TopProduct[]> {
    const response = await apiClient.get("/dashboard/top-products", { params: { period, limit } });
    return response.data.products;
  }

  async getRevenueOverTime(period: string = "month", granularity: string = "day"): Promise<RevenuePoint[]> {
    const response = await apiClient.get("/dashboard/revenue-over-time", { params: { period, granularity } });
    return response.data.data;
  }
}
