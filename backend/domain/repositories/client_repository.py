from abc import ABC, abstractmethod

from domain.entities.client import Client


class ClientRepository(ABC):
    @abstractmethod
    def create(self, user_id: str, name: str, email: str, phone: str, address: str) -> Client:
        ...

    @abstractmethod
    def list_by_user(self, user_id: str) -> list[Client]:
        ...

    @abstractmethod
    def update(self, client_id: str, user_id: str, name: str, email: str, phone: str, address: str) -> Client:
        ...
