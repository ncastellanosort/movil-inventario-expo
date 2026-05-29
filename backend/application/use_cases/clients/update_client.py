from domain.entities.client import Client
from domain.repositories.client_repository import ClientRepository


class UpdateClientUseCase:
    def __init__(self, repository: ClientRepository):
        self.repository = repository

    def execute(self, client_id: str, user_id: str, name: str, email: str, phone: str, address: str) -> Client:
        if not name.strip():
            raise ValueError("Client name is required")
        return self.repository.update(client_id, user_id, name.strip(), email, phone, address)
