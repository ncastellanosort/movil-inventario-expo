# Backend Structure — Clean Architecture (FastAPI + Python)

```
backend/
├── pyproject.toml                  ← Dependencies (FastAPI, sqlalchemy, supabase, etc.)
├── alembic.ini
├── alembic/
│   └── versions/                   ← Migration files
├── .env                            ← SUPABASE_URL, SUPABASE_ANON_KEY, etc.
│
├── src/
│   ├── main.py                     ← FastAPI app factory, middleware registration
│   ├── config.py                   ← Settings (Pydantic BaseSettings, reads .env)
│   │
│   ├── domain/                     ← INNER LAYER
│   │   ├── models/
│   │   │   ├── profile.py
│   │   │   ├── client.py
│   │   │   ├── product.py
│   │   │   ├── invoice.py
│   │   │   └── invoice_item.py
│   │   ├── repositories/
│   │   │   ├── profile_repository.py    ← ABC
│   │   │   ├── client_repository.py
│   │   │   ├── product_repository.py
│   │   │   ├── invoice_repository.py
│   │   │   └── dashboard_repository.py
│   │   └── exceptions.py               ← Domain exceptions (NotFound, Unauthorized, etc.)
│   │
│   ├── application/                ← Use cases + DTOs
│   │   ├── dto/
│   │   │   ├── auth_dto.py
│   │   │   ├── client_dto.py
│   │   │   ├── product_dto.py
│   │   │   ├── invoice_dto.py
│   │   │   └── dashboard_dto.py
│   │   └── services/
│   │       ├── auth_service.py
│   │       ├── client_service.py
│   │       ├── product_service.py
│   │       ├── invoice_service.py
│   │       └── dashboard_service.py
│   │
│   ├── infrastructure/             ← External adapters
│   │   ├── database/
│   │   │   ├── session.py              ← Async SQLAlchemy engine + session factory
│   │   │   └── base.py                 ← DeclarativeBase
│   │   ├── supabase/
│   │   │   └── client.py               ← Supabase SDK client (singleton)
│   │   └── repositories/
│   │       ├── sql_profile_repository.py
│   │       ├── sql_client_repository.py
│   │       ├── sql_product_repository.py
│   │       ├── sql_invoice_repository.py
│   │       └── sql_dashboard_repository.py
│   │
│   └── interfaces/                 ← HTTP layer (routers, middleware, DI)
│       ├── middleware/
│       │   └── auth_middleware.py
│       ├── dependencies/
│       │   ├── auth.py                 ← get_current_user, require_role
│       │   └── database.py             ← get_db session
│       ├── routers/
│       │   ├── auth_router.py
│       │   ├── client_router.py
│       │   ├── product_router.py
│       │   ├── invoice_router.py
│       │   └── dashboard_router.py
│       └── schemas/                ← Pydantic request/response schemas
│           ├── auth_schemas.py
│           ├── client_schemas.py
│           ├── product_schemas.py
│           ├── invoice_schemas.py
│           └── dashboard_schemas.py
│
└── tests/
    ├── unit/
    │   ├── domain/
    │   └── application/
    └── integration/
        └── routers/
```

---

## Layer Rules

| Layer          | Can import from               | Cannot import from                  |
|----------------|-------------------------------|-------------------------------------|
| domain         | nothing (stdlib only)         | application, infrastructure, interfaces |
| application    | domain                        | infrastructure, interfaces          |
| infrastructure | domain, application (DTOs)   | interfaces                          |
| interfaces     | domain, application, infrastructure | — (orchestration layer)       |

---

## Key Files

### `src/config.py`
```python
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    supabase_url: str
    supabase_anon_key: str
    supabase_service_role_key: str
    supabase_jwt_secret: str
    database_url: str
    app_name: str = "Invoice API"
    debug: bool = False

    class Config:
        env_file = ".env"

settings = Settings()
```

### `src/domain/models/product.py`
```python
from dataclasses import dataclass
from decimal import Decimal
from uuid import UUID
from datetime import datetime

@dataclass
class Product:
    id: UUID
    user_id: UUID
    name: str
    price: Decimal
    stock: int
    description: str | None = None
    created_at: datetime | None = None
```

### `src/domain/repositories/product_repository.py`
```python
from abc import ABC, abstractmethod

class ProductRepository(ABC):
    @abstractmethod
    async def get_all(self, user_id: UUID, search: str | None = None) -> list[Product]: ...
    @abstractmethod
    async def create(self, product: Product) -> Product: ...
    @abstractmethod
    async def get_by_id(self, product_id: UUID) -> Product | None: ...
```

### `src/application/services/product_service.py`
```python
class ProductService:
    def __init__(self, repo: ProductRepository):
        self.repo = repo

    async def list_products(self, user_id: UUID, search: str | None = None) -> list[Product]:
        return await self.repo.get_all(user_id, search)

    async def create_product(self, dto: CreateProductDTO, user_id: UUID) -> Product:
        product = Product(id=uuid4(), user_id=user_id, ...)
        return await self.repo.create(product)
```

### `src/interfaces/routers/product_router.py`
```python
router = APIRouter(prefix="/products", tags=["products"])

@router.get("", response_model=ProductListResponse)
async def list_products(
    search: str | None = None,
    user: dict = Depends(get_current_user),
    service: ProductService = Depends(get_product_service),
):
    products = await service.list_products(user["user_id"], search)
    return ProductListResponse(items=products, total=len(products))

@router.post("", response_model=ProductResponse, status_code=201,
             dependencies=[Depends(require_role("admin"))])
async def create_product(
    body: CreateProductRequest,
    user: dict = Depends(get_current_user),
    service: ProductService = Depends(get_product_service),
):
    product = await service.create_product(body, user["user_id"])
    return product
```

### `src/interfaces/dependencies/auth.py`
```python
async def get_current_user(request: Request) -> dict:
    return request.state.user  # Set by auth middleware

def require_role(role: str):
    async def guard(user: dict = Depends(get_current_user)) -> dict:
        if user["role"] != role:
            raise HTTPException(403, f"Requires {role} role")
        return user
    return guard
```

---

## DI Wiring

Use FastAPI's built-in `Depends()`:

```python
# src/interfaces/dependencies/database.py
async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with SessionLocal() as session:
        yield session

def get_product_service(db = Depends(get_db)) -> ProductService:
    repo = SqlProductRepository(db)
    return ProductService(repo)
```

No third-party DI container needed — FastAPI's `Depends` handles the full chain.

---

## Middleware Registration Order (`src/main.py`)

```python
app = FastAPI(title="Invoice API", version="1.0.0")

app.add_middleware(AuthMiddleware)            # 1. JWT validation
app.add_middleware(CORSMiddleware, ...)       # 2. CORS

app.include_router(auth_router, prefix="/api/v1/auth")
app.include_router(client_router, prefix="/api/v1")
app.include_router(product_router, prefix="/api/v1")
app.include_router(invoice_router, prefix="/api/v1")
app.include_router(dashboard_router, prefix="/api/v1")
```
