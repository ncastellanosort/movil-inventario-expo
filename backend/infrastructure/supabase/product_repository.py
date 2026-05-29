from decimal import Decimal
from uuid import UUID

from domain.entities.product import Product
from domain.repositories.product_repository import ProductRepository as ProductRepositoryABC
from infrastructure.supabase.client import get_supabase


class ProductRepository(ProductRepositoryABC):
    def create(self, user_id: str, name: str, description: str, price: float, stock: int) -> Product:
        sb = get_supabase()
        data = {
            "user_id": user_id,
            "name": name,
            "description": description,
            "price": price,
            "stock": stock,
        }
        result = sb.table("products").insert(data).execute()
        row = result.data[0]
        return Product(
            id=UUID(row["id"]),
            user_id=UUID(row["user_id"]),
            name=row["name"],
            description=row["description"] or "",
            price=Decimal(str(row["price"])),
            stock=row["stock"] or 0,
        )

    def list_all(self) -> list[Product]:
        sb = get_supabase()
        result = sb.table("products").select("*").execute()
        return [
            Product(
                id=UUID(r["id"]),
                user_id=UUID(r["user_id"]),
                name=r["name"],
                description=r["description"] or "",
                price=Decimal(str(r["price"])),
                stock=r["stock"] or 0,
            )
            for r in result.data
        ]

    def get_by_id(self, product_id: str) -> Product:
        sb = get_supabase()
        result = sb.table("products").select("*").eq("id", product_id).single().execute()
        r = result.data
        return Product(
            id=UUID(r["id"]),
            user_id=UUID(r["user_id"]),
            name=r["name"],
            description=r["description"] or "",
            price=Decimal(str(r["price"])),
            stock=r["stock"] or 0,
        )

    def update(self, product_id: str, name: str, description: str, price: float, stock: int) -> Product:
        sb = get_supabase()
        data = {"name": name, "description": description, "price": price, "stock": stock}
        result = sb.table("products").update(data).eq("id", product_id).execute()
        row = result.data[0]
        return Product(
            id=UUID(row["id"]),
            user_id=UUID(row["user_id"]),
            name=row["name"],
            description=row["description"] or "",
            price=Decimal(str(row["price"])),
            stock=row["stock"] or 0,
        )
