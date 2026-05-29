from dataclasses import dataclass, field
from datetime import datetime
from decimal import Decimal
from uuid import UUID


@dataclass
class InvoiceItem:
    id: UUID
    invoice_id: UUID
    product_id: UUID
    product_name: str
    quantity: int
    unit_price: Decimal
    subtotal: Decimal


@dataclass
class Invoice:
    id: UUID
    user_id: UUID
    client_id: UUID
    client_name: str
    total: Decimal
    status: str
    items: list[InvoiceItem] = field(default_factory=list)
    created_at: datetime = field(default_factory=datetime.utcnow)
