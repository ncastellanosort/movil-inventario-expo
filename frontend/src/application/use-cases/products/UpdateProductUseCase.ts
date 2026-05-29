import { Product } from "../../../domain/entities/Product";
import { IProductRepository } from "../../../domain/repositories/IProductRepository";

export class UpdateProductUseCase {
  constructor(private repository: IProductRepository) {}

  async execute(id: string, data: { name: string; description: string; price: number; stock: number }): Promise<Product> {
    if (!data.name.trim()) throw new Error("Product name is required");
    if (data.price < 0) throw new Error("Price cannot be negative");
    if (data.stock < 0) throw new Error("Stock cannot be negative");
    return this.repository.update(id, data);
  }
}
