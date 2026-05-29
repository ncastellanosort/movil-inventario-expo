import { IInvoiceRepository } from "../../../domain/repositories/IInvoiceRepository";
import { Invoice, CreateInvoiceItem } from "../../../domain/entities/Invoice";

export class CreateInvoiceUseCase {
  constructor(private repo: IInvoiceRepository) {}

  async execute(client_id: string, items: CreateInvoiceItem[]): Promise<Invoice> {
    return this.repo.create(client_id, items);
  }
}
