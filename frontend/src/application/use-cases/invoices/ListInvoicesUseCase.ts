import { IInvoiceRepository } from "../../../domain/repositories/IInvoiceRepository";
import { Invoice } from "../../../domain/entities/Invoice";

export class ListInvoicesUseCase {
  constructor(private repo: IInvoiceRepository) {}

  async execute(): Promise<Invoice[]> {
    return this.repo.list();
  }
}
