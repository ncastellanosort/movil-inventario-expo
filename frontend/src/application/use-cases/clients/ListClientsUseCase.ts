import { IClientRepository } from "../../../domain/repositories/IClientRepository";
import { Client } from "../../../domain/entities/Client";

export class ListClientsUseCase {
  constructor(private repo: IClientRepository) {}

  async execute(): Promise<Client[]> {
    return this.repo.list();
  }
}
