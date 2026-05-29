import { Invoice, CreateInvoiceItem } from "../entities/Invoice";

export interface IInvoiceRepository {
  create(client_id: string, items: CreateInvoiceItem[]): Promise<Invoice>;
  list(): Promise<Invoice[]>;
  getById(id: string): Promise<Invoice>;
}
