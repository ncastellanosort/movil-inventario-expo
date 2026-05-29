import { IProductRepository } from "../../../domain/repositories/IProductRepository";
import { Product } from "../../../domain/entities/Product";

export class ListProductsUseCase {
  constructor(private repo: IProductRepository) {}

  async execute(): Promise<Product[]> {
    return this.repo.list();
  }
}
