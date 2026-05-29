from domain.services.auth_service import AuthService as AuthServiceABC
from infrastructure.supabase.client import get_supabase
from infrastructure.supabase.auth_repository import AuthRepository


class SupabaseAuthService(AuthServiceABC):
    def __init__(self):
        self.auth_repo = AuthRepository()

    def sign_up(self, email: str, password: str) -> dict:
        sb = get_supabase()
        auth_result = sb.auth.sign_up({"email": email, "password": password})
        if not auth_result.user:
            raise ValueError("Registration failed")
        user = self.auth_repo.get_user_by_id(auth_result.user.id)
        access_token = auth_result.session.access_token if auth_result.session else None
        return {
            "access_token": access_token,
            "user": {
                "id": str(auth_result.user.id),
                "email": email,
                "role": user.role if user else "user",
            },
        }

    def sign_in(self, email: str, password: str) -> dict:
        sb = get_supabase()
        auth_result = sb.auth.sign_in_with_password({"email": email, "password": password})
        if not auth_result.user:
            raise ValueError("Invalid credentials")
        user = self.auth_repo.get_user_by_id(auth_result.user.id)
        return {
            "access_token": auth_result.session.access_token,
            "user": {
                "id": str(auth_result.user.id),
                "email": email,
                "role": user.role if user else "user",
            },
        }

    def get_user(self, token: str):
        sb = get_supabase()
        return sb.auth.get_user(token)
