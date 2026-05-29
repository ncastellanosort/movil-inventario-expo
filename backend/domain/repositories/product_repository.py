from abc import ABC, abstractmethod

from domain.entities.product import Product


class ProductRepository(ABC):
    @abstractmethod
    def create(self, user_id: str, name: str, description: str, price: float, stock: int) -> Product:
        ...

    @abstractmethod
    def list_all(self) -> list[Product]:
        ...

    @abstractmethod
    def get_by_id(self, product_id: str) -> Product:
        ...

    @abstractmethod
    def update(self, product_id: str, name: str, description: str, price: float, stock: int) -> Product:
        ...
