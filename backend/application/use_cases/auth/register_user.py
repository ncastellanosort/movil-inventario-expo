from domain.entities.user import User


class RegisterUserUseCase:
    def __init__(self, auth_service):
        self.auth_service = auth_service

    def execute(self, email: str, password: str) -> dict:
        result = self.auth_service.sign_up(email, password)
        if not result.get("user"):
            raise ValueError("Registration failed")
        return result
