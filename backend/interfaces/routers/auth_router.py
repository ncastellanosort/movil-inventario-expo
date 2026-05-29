from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from application.use_cases.auth.register_user import RegisterUserUseCase
from application.use_cases.auth.login_user import LoginUserUseCase
from infrastructure.supabase.supabase_auth_service import SupabaseAuthService
from interfaces.dependencies.auth import get_current_user

router = APIRouter()
auth_service = SupabaseAuthService()


class RegisterRequest(BaseModel):
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


@router.post("/register", status_code=201)
def register(req: RegisterRequest):
    use_case = RegisterUserUseCase(auth_service)
    try:
        result = use_case.execute(req.email, req.password)
        return result
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e)) from e
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e)) from e


@router.post("/login")
def login(req: LoginRequest):
    use_case = LoginUserUseCase(auth_service)
    try:
        result = use_case.execute(req.email, req.password)
        return result
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e)) from e
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e)) from e


@router.get("/me")
def me(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user["user_id"],
        "email": current_user.get("email", ""),
        "role": current_user["role"],
    }
