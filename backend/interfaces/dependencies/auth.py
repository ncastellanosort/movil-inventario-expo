from fastapi import Depends, HTTPException, Security
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from infrastructure.supabase.client import get_supabase
from infrastructure.supabase.auth_repository import AuthRepository

security = HTTPBearer()
auth_repository = AuthRepository()


async def get_current_user(credentials: HTTPAuthorizationCredentials = Security(security)) -> dict:
    token = credentials.credentials
    sb = get_supabase()
    try:
        user = sb.auth.get_user(token)
        if not user or not user.user:
            raise HTTPException(status_code=401, detail="Invalid token")
        user_id = user.user.id
        role = auth_repository.get_user_role(user_id)
        return {"user_id": user_id, "role": role}
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Authentication failed: {str(e)}") from e


def require_role(required_role: str):
    async def role_checker(current_user: dict = Depends(get_current_user)) -> dict:
        if current_user["role"] != required_role:
            raise HTTPException(status_code=403, detail=f"Role '{required_role}' required")
        return current_user
    return role_checker
