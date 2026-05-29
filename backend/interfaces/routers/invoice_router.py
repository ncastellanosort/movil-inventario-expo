from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from application.use_cases.invoices.create_invoice import CreateInvoiceUseCase
from application.use_cases.invoices.list_invoices import ListInvoicesUseCase
from application.use_cases.invoices.get_invoice import GetInvoiceUseCase
from domain.exceptions import InsufficientStockError, NotFoundError
from infrastructure.supabase.invoice_repository import InvoiceRepository
from infrastructure.supabase.product_repository import ProductRepository
from interfaces.dependencies.auth import get_current_user

router = APIRouter()
invoice_repository = InvoiceRepository()
product_repository = ProductRepository()


class InvoiceItemRequest(BaseModel):
    product_id: str
    quantity: int


class CreateInvoiceRequest(BaseModel):
    client_id: str
    items: list[InvoiceItemRequest]


@router.post("", status_code=201)
def create_invoice(req: CreateInvoiceRequest, current_user: dict = Depends(get_current_user)):
    use_case = CreateInvoiceUseCase(invoice_repository, product_repository)
    try:
        items = [{"product_id": i.product_id, "quantity": i.quantity} for i in req.items]
        invoice = use_case.execute(current_user["user_id"], req.client_id, items)
        return {
            "id": str(invoice.id),
            "client_id": str(invoice.client_id),
            "client_name": invoice.client_name,
            "total": float(invoice.total),
            "status": invoice.status,
            "items": [
                {
                    "id": str(i.id),
                    "product_id": str(i.product_id),
                    "product_name": i.product_name,
                    "quantity": i.quantity,
                    "unit_price": float(i.unit_price),
                    "subtotal": float(i.subtotal),
                }
                for i in invoice.items
            ],
            "created_at": invoice.created_at.isoformat() if invoice.created_at else None,
        }
    except InsufficientStockError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e


@router.get("")
def list_invoices(current_user: dict = Depends(get_current_user)):
    use_case = ListInvoicesUseCase(invoice_repository)
    invoices = use_case.execute(current_user["user_id"])
    return {
        "items": [
            {
                "id": str(inv.id),
                "client_id": str(inv.client_id),
                "client_name": inv.client_name,
                "total": float(inv.total),
                "status": inv.status,
                "created_at": inv.created_at.isoformat() if inv.created_at else None,
            }
            for inv in invoices
        ],
        "total": len(invoices),
    }


@router.get("/{invoice_id}")
def get_invoice(invoice_id: str, current_user: dict = Depends(get_current_user)):
    use_case = GetInvoiceUseCase(invoice_repository)
    try:
        invoice = use_case.execute(current_user["user_id"], invoice_id)
        return {
            "id": str(invoice.id),
            "client_id": str(invoice.client_id),
            "client_name": invoice.client_name,
            "total": float(invoice.total),
            "status": invoice.status,
            "items": [
                {
                    "id": str(i.id),
                    "product_id": str(i.product_id),
                    "product_name": i.product_name,
                    "quantity": i.quantity,
                    "unit_price": float(i.unit_price),
                    "subtotal": float(i.subtotal),
                }
                for i in invoice.items
            ],
            "created_at": invoice.created_at.isoformat() if invoice.created_at else None,
        }
    except NotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e)) from e
