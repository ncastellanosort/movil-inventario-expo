from domain.entities.invoice import Invoice
from domain.repositories.invoice_repository import InvoiceRepository


class ListInvoicesUseCase:
    def __init__(self, repository: InvoiceRepository):
        self.repository = repository

    def execute(self, user_id: str) -> list[Invoice]:
        return self.repository.list_by_user(user_id)
