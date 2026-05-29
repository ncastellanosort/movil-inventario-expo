from dataclasses import dataclass, field
from datetime import datetime
from uuid import UUID


@dataclass
class Client:
    id: UUID
    user_id: UUID
    name: str
    email: str = ""
    phone: str = ""
    address: str = ""
    created_at: datetime = field(default_factory=datetime.utcnow)
