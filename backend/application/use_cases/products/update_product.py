from domain.entities.product import Product
from domain.repositories.product_repository import ProductRepository


class UpdateProductUseCase:
    def __init__(self, repository: ProductRepository):
        self.repository = repository

    def execute(self, product_id: str, name: str, description: str, price: float, stock: int) -> Product:
        if not name.strip():
            raise ValueError("Product name is required")
        if price < 0:
            raise ValueError("Price cannot be negative")
        if stock < 0:
            raise ValueError("Stock cannot be negative")
        return self.repository.update(product_id, name.strip(), description, price, stock)
