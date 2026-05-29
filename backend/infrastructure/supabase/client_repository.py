from uuid import UUID

from domain.entities.client import Client
from domain.repositories.client_repository import ClientRepository as ClientRepositoryABC
from infrastructure.supabase.client import get_supabase


class ClientRepository(ClientRepositoryABC):
    def create(self, user_id: str, name: str, email: str, phone: str, address: str) -> Client:
        sb = get_supabase()
        data = {
            "user_id": user_id,
            "name": name,
            "email": email,
            "phone": phone,
            "address": address,
        }
        result = sb.table("clients").insert(data).execute()
        row = result.data[0]
        return Client(
            id=UUID(row["id"]),
            user_id=UUID(row["user_id"]),
            name=row["name"],
            email=row["email"] or "",
            phone=row["phone"] or "",
            address=row["address"] or "",
        )

    def list_by_user(self, user_id: str) -> list[Client]:
        sb = get_supabase()
        result = sb.table("clients").select("*").eq("user_id", user_id).execute()
        return [
            Client(
                id=UUID(r["id"]),
                user_id=UUID(r["user_id"]),
                name=r["name"],
                email=r["email"] or "",
                phone=r["phone"] or "",
                address=r["address"] or "",
            )
            for r in result.data
        ]

    def update(self, client_id: str, user_id: str, name: str, email: str, phone: str, address: str) -> Client:
        sb = get_supabase()
        data = {"name": name, "email": email, "phone": phone, "address": address}
        result = sb.table("clients").update(data).eq("id", client_id).eq("user_id", user_id).execute()
        row = result.data[0]
        return Client(
            id=UUID(row["id"]),
            user_id=UUID(row["user_id"]),
            name=row["name"],
            email=row["email"] or "",
            phone=row["phone"] or "",
            address=row["address"] or "",
        )
