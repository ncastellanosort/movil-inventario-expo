from dataclasses import dataclass
from uuid import UUID


@dataclass
class User:
    id: UUID
    user_id: UUID
    email: str
    role: str
    name: str = ""
