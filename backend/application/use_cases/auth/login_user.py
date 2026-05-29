class LoginUserUseCase:
    def __init__(self, auth_service):
        self.auth_service = auth_service

    def execute(self, email: str, password: str) -> dict:
        result = self.auth_service.sign_in(email, password)
        if not result.get("access_token"):
            raise ValueError("Invalid credentials")
        return result
