import { IDashboardRepository, DashboardSummary } from "../../../domain/repositories/IDashboardRepository";

export class GetSummaryUseCase {
  constructor(private repo: IDashboardRepository) {}

  async execute(period?: string): Promise<DashboardSummary> {
    return this.repo.getSummary(period);
  }
}
