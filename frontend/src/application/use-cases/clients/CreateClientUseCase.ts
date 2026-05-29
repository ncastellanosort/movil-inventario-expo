import { IClientRepository } from "../../../domain/repositories/IClientRepository";
import { Client } from "../../../domain/entities/Client";

export class CreateClientUseCase {
  constructor(private repo: IClientRepository) {}

  async execute(data: { name: string; email: string; phone: string; address: string }): Promise<Client> {
    return this.repo.create(data);
  }
}
