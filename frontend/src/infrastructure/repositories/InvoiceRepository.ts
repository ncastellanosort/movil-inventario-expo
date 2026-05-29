import apiClient from "../api/api-client";
import { IInvoiceRepository } from "../../domain/repositories/IInvoiceRepository";
import { Invoice, CreateInvoiceItem } from "../../domain/entities/Invoice";

export class InvoiceRepository implements IInvoiceRepository {
  async create(client_id: string, items: CreateInvoiceItem[]): Promise<Invoice> {
    const response = await apiClient.post("/invoices", { client_id, items });
    return response.data;
  }

  async list(): Promise<Invoice[]> {
    const response = await apiClient.get("/invoices");
    return response.data.items;
  }

  async getById(id: string): Promise<Invoice> {
    const response = await apiClient.get(`/invoices/${id}`);
    return response.data;
  }
}
