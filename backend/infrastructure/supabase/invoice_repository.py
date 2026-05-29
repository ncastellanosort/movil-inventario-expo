from decimal import Decimal
from uuid import UUID

from domain.entities.invoice import Invoice, InvoiceItem
from domain.repositories.invoice_repository import InvoiceRepository as InvoiceRepositoryABC
from infrastructure.supabase.client import get_supabase


class InvoiceRepository(InvoiceRepositoryABC):
    def create(self, user_id: str, client_id: str, total: float, items: list[dict]) -> Invoice:
        sb = get_supabase()
        invoice_data = {
            "user_id": user_id,
            "client_id": client_id,
            "total": total,
            "status": "pending",
        }
        inv_result = sb.table("invoices").insert(invoice_data).execute()
        inv_row = inv_result.data[0]
        invoice_id = inv_row["id"]

        item_entities = []
        for item in items:
            item_data = {
                "invoice_id": invoice_id,
                "product_id": item["product_id"],
                "quantity": item["quantity"],
                "unit_price": item["unit_price"],
                "subtotal": item["subtotal"],
            }
            item_result = sb.table("invoice_items").insert(item_data).execute()
            ir = item_result.data[0]
            item_entities.append(InvoiceItem(
                id=UUID(ir["id"]),
                invoice_id=UUID(ir["invoice_id"]),
                product_id=UUID(ir["product_id"]),
                product_name=item.get("product_name", ""),
                quantity=ir["quantity"],
                unit_price=Decimal(str(ir["unit_price"])),
                subtotal=Decimal(str(ir["subtotal"])),
            ))

        client_result = sb.table("clients").select("name").eq("id", client_id).single().execute()
        client_name = client_result.data["name"] if client_result.data else ""

        return Invoice(
            id=UUID(invoice_id),
            user_id=UUID(inv_row["user_id"]),
            client_id=UUID(inv_row["client_id"]),
            client_name=client_name,
            total=Decimal(str(inv_row["total"])),
            status=inv_row["status"],
            items=item_entities,
        )

    def list_by_user(self, user_id: str) -> list[Invoice]:
        sb = get_supabase()
        result = sb.table("invoices").select("*, clients(name)").eq("user_id", user_id).order("created_at", desc=True).execute()
        invoices = []
        for row in result.data:
            invoices.append(Invoice(
                id=UUID(row["id"]),
                user_id=UUID(row["user_id"]),
                client_id=UUID(row["client_id"]),
                client_name=row.get("clients", {}).get("name", "") if row.get("clients") else "",
                total=Decimal(str(row["total"])),
                status=row["status"],
            ))
        return invoices

    def get_by_id(self, user_id: str, invoice_id: str) -> Invoice:
        sb = get_supabase()
        inv_result = sb.table("invoices").select("*, clients(name, email)").eq("id", invoice_id).eq("user_id", user_id).single().execute()
        inv_row = inv_result.data

        items_result = sb.table("invoice_items").select("*, products(name)").eq("invoice_id", invoice_id).execute()
        items = []
        for ir in items_result.data:
            items.append(InvoiceItem(
                id=UUID(ir["id"]),
                invoice_id=UUID(ir["invoice_id"]),
                product_id=UUID(ir["product_id"]),
                product_name=ir.get("products", {}).get("name", "") if ir.get("products") else "",
                quantity=ir["quantity"],
                unit_price=Decimal(str(ir["unit_price"])),
                subtotal=Decimal(str(ir["subtotal"])),
            ))

        return Invoice(
            id=UUID(inv_row["id"]),
            user_id=UUID(inv_row["user_id"]),
            client_id=UUID(inv_row["client_id"]),
            client_name=inv_row.get("clients", {}).get("name", "") if inv_row.get("clients") else "",
            total=Decimal(str(inv_row["total"])),
            status=inv_row["status"],
            items=items,
        )
