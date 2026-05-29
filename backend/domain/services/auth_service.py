from abc import ABC, abstractmethod


class AuthService(ABC):
    @abstractmethod
    def sign_up(self, email: str, password: str) -> dict:
        ...

    @abstractmethod
    def sign_in(self, email: str, password: str) -> dict:
        ...

    @abstractmethod
    def get_user(self, token: str):
        ...
