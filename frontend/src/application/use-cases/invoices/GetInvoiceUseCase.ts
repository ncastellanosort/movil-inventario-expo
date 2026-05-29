import { IInvoiceRepository } from "../../../domain/repositories/IInvoiceRepository";
import { Invoice } from "../../../domain/entities/Invoice";

export class GetInvoiceUseCase {
  constructor(private repo: IInvoiceRepository) {}

  async execute(id: string): Promise<Invoice> {
    return this.repo.getById(id);
  }
}
