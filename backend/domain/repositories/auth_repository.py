from abc import ABC, abstractmethod

from domain.entities.user import User


class AuthRepository(ABC):
    @abstractmethod
    def get_user_by_id(self, user_id: str) -> User | None:
        ...

    @abstractmethod
    def get_user_role(self, user_id: str) -> str:
        ...
