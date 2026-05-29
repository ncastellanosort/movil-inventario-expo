import { IAuthRepository } from "../../../domain/repositories/IAuthRepository";
import { User } from "../../../domain/entities/User";

export class RegisterUseCase {
  constructor(private authRepo: IAuthRepository) {}

  async execute(email: string, password: string): Promise<{ user: User; token: string }> {
    return this.authRepo.register(email, password);
  }
}
