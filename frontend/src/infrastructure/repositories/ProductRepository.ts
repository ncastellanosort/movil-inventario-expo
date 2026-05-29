import apiClient from "../api/api-client";
import { IProductRepository } from "../../domain/repositories/IProductRepository";
import { Product } from "../../domain/entities/Product";

export class ProductRepository implements IProductRepository {
  async create(data: { name: string; description: string; price: number; stock: number }): Promise<Product> {
    const response = await apiClient.post("/products", data);
    return response.data;
  }

  async list(): Promise<Product[]> {
    const response = await apiClient.get("/products");
    return response.data.items;
  }

  async update(id: string, data: { name: string; description: string; price: number; stock: number }): Promise<Product> {
    const response = await apiClient.put(`/products/${id}`, data);
    return response.data;
  }
}
