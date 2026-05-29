from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from application.use_cases.clients.create_client import CreateClientUseCase
from application.use_cases.clients.list_clients import ListClientsUseCase
from application.use_cases.clients.update_client import UpdateClientUseCase
from infrastructure.supabase.client_repository import ClientRepository
from interfaces.dependencies.auth import get_current_user

router = APIRouter()
client_repository = ClientRepository()


class CreateClientRequest(BaseModel):
    name: str
    email: str = ""
    phone: str = ""
    address: str = ""


class UpdateClientRequest(BaseModel):
    name: str
    email: str = ""
    phone: str = ""
    address: str = ""


def _client_to_dict(c):
    return {
        "id": str(c.id),
        "name": c.name,
        "email": c.email,
        "phone": c.phone,
        "address": c.address,
        "created_at": c.created_at.isoformat() if c.created_at else None,
    }


@router.post("", status_code=201)
def create_client(req: CreateClientRequest, current_user: dict = Depends(get_current_user)):
    use_case = CreateClientUseCase(client_repository)
    try:
        client = use_case.execute(
            current_user["user_id"], req.name, req.email, req.phone, req.address
        )
        return _client_to_dict(client)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e


@router.get("")
def list_clients(current_user: dict = Depends(get_current_user)):
    use_case = ListClientsUseCase(client_repository)
    clients = use_case.execute(current_user["user_id"])
    return {"items": [_client_to_dict(c) for c in clients], "total": len(clients)}


@router.put("/{client_id}")
def update_client(client_id: str, req: UpdateClientRequest, current_user: dict = Depends(get_current_user)):
    use_case = UpdateClientUseCase(client_repository)
    try:
        client = use_case.execute(
            client_id, current_user["user_id"], req.name, req.email, req.phone, req.address
        )
        return _client_to_dict(client)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
