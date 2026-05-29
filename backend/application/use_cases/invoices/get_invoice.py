from domain.entities.invoice import Invoice
from domain.exceptions import NotFoundError
from domain.repositories.invoice_repository import InvoiceRepository


class GetInvoiceUseCase:
    def __init__(self, repository: InvoiceRepository):
        self.repository = repository

    def execute(self, user_id: str, invoice_id: str) -> Invoice:
        invoice = self.repository.get_by_id(user_id, invoice_id)
        if not invoice:
            raise NotFoundError("Invoice", invoice_id)
        return invoice
