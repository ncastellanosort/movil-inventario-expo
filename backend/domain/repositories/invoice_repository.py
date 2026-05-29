from abc import ABC, abstractmethod

from domain.entities.invoice import Invoice


class InvoiceRepository(ABC):
    @abstractmethod
    def create(self, user_id: str, client_id: str, total: float, items: list[dict]) -> Invoice:
        ...

    @abstractmethod
    def list_by_user(self, user_id: str) -> list[Invoice]:
        ...

    @abstractmethod
    def get_by_id(self, user_id: str, invoice_id: str) -> Invoice:
        ...
