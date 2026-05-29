from domain.entities.client import Client
from domain.repositories.client_repository import ClientRepository


class ListClientsUseCase:
    def __init__(self, repository: ClientRepository):
        self.repository = repository

    def execute(self, user_id: str) -> list[Client]:
        return self.repository.list_by_user(user_id)
