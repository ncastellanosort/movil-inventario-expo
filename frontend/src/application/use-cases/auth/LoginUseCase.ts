import { IAuthRepository } from "../../../domain/repositories/IAuthRepository";
import { User } from "../../../domain/entities/User";

export class LoginUseCase {
  constructor(private authRepo: IAuthRepository) {}

  async execute(email: string, password: string): Promise<{ user: User; token: string }> {
    return this.authRepo.login(email, password);
  }
}
