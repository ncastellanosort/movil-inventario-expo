from dataclasses import dataclass, field
from datetime import datetime
from decimal import Decimal
from uuid import UUID


@dataclass
class Product:
    id: UUID
    user_id: UUID
    name: str
    price: Decimal
    description: str = ""
    stock: int = 0
    created_at: datetime = field(default_factory=datetime.utcnow)
