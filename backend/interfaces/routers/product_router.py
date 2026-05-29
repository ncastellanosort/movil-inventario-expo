from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from application.use_cases.products.create_product import CreateProductUseCase
from application.use_cases.products.list_products import ListProductsUseCase
from application.use_cases.products.update_product import UpdateProductUseCase
from infrastructure.supabase.product_repository import ProductRepository
from interfaces.dependencies.auth import get_current_user, require_role

router = APIRouter()
product_repository = ProductRepository()


class CreateProductRequest(BaseModel):
    name: str
    description: str = ""
    price: float
    stock: int = 0


class UpdateProductRequest(BaseModel):
    name: str
    description: str = ""
    price: float
    stock: int = 0


def _product_to_dict(p):
    return {
        "id": str(p.id),
        "name": p.name,
        "description": p.description,
        "price": float(p.price),
        "stock": p.stock,
        "created_at": p.created_at.isoformat() if p.created_at else None,
    }


@router.post("", status_code=201)
def create_product(
    req: CreateProductRequest,
    current_user: dict = Depends(require_role("admin")),
):
    use_case = CreateProductUseCase(product_repository)
    try:
        product = use_case.execute(
            current_user["user_id"], req.name, req.description, req.price, req.stock
        )
        return _product_to_dict(product)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e


@router.get("")
def list_products(current_user: dict = Depends(get_current_user)):
    use_case = ListProductsUseCase(product_repository)
    products = use_case.execute(current_user["user_id"])
    return {"items": [_product_to_dict(p) for p in products], "total": len(products)}


@router.put("/{product_id}")
def update_product(
    product_id: str,
    req: UpdateProductRequest,
    current_user: dict = Depends(require_role("admin")),
):
    use_case = UpdateProductUseCase(product_repository)
    try:
        product = use_case.execute(product_id, req.name, req.description, req.price, req.stock)
        return _product_to_dict(product)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
