import { User } from "../entities/User";

export interface IAuthRepository {
  register(email: string, password: string): Promise<{ user: User; token: string }>;
  login(email: string, password: string): Promise<{ user: User; token: string }>;
  logout(): Promise<void>;
  getSession(): Promise<{ user: User; token: string } | null>;
}
