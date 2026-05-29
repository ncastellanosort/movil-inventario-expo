import { Client } from "../../../domain/entities/Client";
import { IClientRepository } from "../../../domain/repositories/IClientRepository";

export class UpdateClientUseCase {
  constructor(private repository: IClientRepository) {}

  async execute(id: string, data: { name: string; email: string; phone: string; address: string }): Promise<Client> {
    if (!data.name.trim()) throw new Error("Client name is required");
    return this.repository.update(id, data);
  }
}
