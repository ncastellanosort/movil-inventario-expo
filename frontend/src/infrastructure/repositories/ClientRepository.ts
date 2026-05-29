import apiClient from "../api/api-client";
import { IClientRepository } from "../../domain/repositories/IClientRepository";
import { Client } from "../../domain/entities/Client";

export class ClientRepository implements IClientRepository {
  async create(data: { name: string; email: string; phone: string; address: string }): Promise<Client> {
    const response = await apiClient.post("/clients", data);
    return response.data;
  }

  async list(): Promise<Client[]> {
    const response = await apiClient.get("/clients");
    return response.data.items;
  }

  async update(id: string, data: { name: string; email: string; phone: string; address: string }): Promise<Client> {
    const response = await apiClient.put(`/clients/${id}`, data);
    return response.data;
  }
}
