from decimal import Decimal

from domain.entities.invoice import Invoice
from domain.exceptions import InsufficientStockError
from domain.repositories.invoice_repository import InvoiceRepository
from domain.repositories.product_repository import ProductRepository


class CreateInvoiceUseCase:
    def __init__(self, invoice_repo: InvoiceRepository, product_repo: ProductRepository):
        self.invoice_repo = invoice_repo
        self.product_repo = product_repo

    def execute(self, user_id: str, client_id: str, items: list[dict]) -> Invoice:
        if not items:
            raise ValueError("Invoice must have at least one item")

        total = Decimal("0")
        enriched_items = []

        for item in items:
            product = self.product_repo.get_by_id(item["product_id"])
            requested_qty = item["quantity"]

            if product.stock < requested_qty:
                raise InsufficientStockError(product.name, requested_qty, product.stock)

            unit_price = item.get("unit_price", float(product.price))
            subtotal = Decimal(str(unit_price)) * requested_qty

            enriched_items.append({
                "product_id": item["product_id"],
                "product_name": product.name,
                "quantity": requested_qty,
                "unit_price": unit_price,
                "subtotal": float(subtotal),
            })
            total += subtotal

        return self.invoice_repo.create(user_id, client_id, float(total), enriched_items)
