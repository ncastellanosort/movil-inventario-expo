from domain.entities.user import User
from domain.repositories.auth_repository import AuthRepository as AuthRepositoryABC
from infrastructure.supabase.client import get_supabase


class AuthRepository(AuthRepositoryABC):
    def get_user_by_id(self, user_id: str) -> User | None:
        sb = get_supabase()
        result = sb.table("profiles").select("*").eq("user_id", user_id).single().execute()
        if not result.data:
            return None
        r = result.data
        return User(
            id=r["id"],
            user_id=r["user_id"],
            email=r.get("email", ""),
            role=r["role"],
        )

    def get_user_role(self, user_id: str) -> str:
        sb = get_supabase()
        result = sb.table("profiles").select("role").eq("user_id", user_id).single().execute()
        if not result.data:
            return "user"
        return result.data["role"]
