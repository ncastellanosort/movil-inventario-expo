import { Product } from "../entities/Product";

export interface IProductRepository {
  create(data: { name: string; description: string; price: number; stock: number }): Promise<Product>;
  list(): Promise<Product[]>;
  update(id: string, data: { name: string; description: string; price: number; stock: number }): Promise<Product>;
}
