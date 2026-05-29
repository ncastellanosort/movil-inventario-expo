import { Client } from "../entities/Client";

export interface IClientRepository {
  create(data: { name: string; email: string; phone: string; address: string }): Promise<Client>;
  list(): Promise<Client[]>;
  update(id: string, data: { name: string; email: string; phone: string; address: string }): Promise<Client>;
}
