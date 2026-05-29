from domain.entities.client import Client
from domain.repositories.client_repository import ClientRepository


class CreateClientUseCase:
    def __init__(self, repository: ClientRepository):
        self.repository = repository

    def execute(self, user_id: str, name: str, email: str, phone: str, address: str) -> Client:
        if not name.strip():
            raise ValueError("Client name is required")
        return self.repository.create(user_id, name.strip(), email, phone, address)
