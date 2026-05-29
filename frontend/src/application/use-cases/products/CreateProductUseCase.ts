import { IProductRepository } from "../../../domain/repositories/IProductRepository";
import { Product } from "../../../domain/entities/Product";

export class CreateProductUseCase {
  constructor(private repo: IProductRepository) {}

  async execute(data: { name: string; description: string; price: number; stock: number }): Promise<Product> {
    return this.repo.create(data);
  }
}
