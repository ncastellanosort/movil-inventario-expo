import { IDashboardRepository, TopProduct } from "../../../domain/repositories/IDashboardRepository";

export class GetTopProductsUseCase {
  constructor(private repo: IDashboardRepository) {}

  async execute(period?: string, limit?: number): Promise<TopProduct[]> {
    return this.repo.getTopProducts(period, limit);
  }
}
