import { IDashboardRepository, RevenuePoint } from "../../../domain/repositories/IDashboardRepository";

export class GetRevenueOverTimeUseCase {
  constructor(private repo: IDashboardRepository) {}

  async execute(period?: string, granularity?: string): Promise<RevenuePoint[]> {
    return this.repo.getRevenueOverTime(period, granularity);
  }
}
