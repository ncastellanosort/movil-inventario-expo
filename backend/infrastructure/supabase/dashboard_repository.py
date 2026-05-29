from collections import defaultdict
from datetime import datetime, timedelta, timezone

from domain.repositories.dashboard_repository import DashboardRepository as DashboardRepositoryABC
from infrastructure.supabase.client import get_supabase


class DashboardRepository(DashboardRepositoryABC):
    def get_summary(self, user_id: str, period: str = "month") -> dict:
        sb = get_supabase()
        start, end = self._get_period_range(period)

        invoices = (
            sb.table("invoices")
            .select("id, total, status, created_at")
            .eq("user_id", user_id)
            .execute()
        )
        clients = (
            sb.table("clients")
            .select("id", count="exact")
            .eq("user_id", user_id)
            .execute()
        )
        products = (
            sb.table("products")
            .select("id", count="exact")
            .eq("user_id", user_id)
            .execute()
        )

        inv_data = invoices.data or []
        start_str = start.isoformat()
        end_str = end.isoformat()

        in_period = [
            i for i in inv_data
            if start_str <= i["created_at"] <= end_str
        ]
        active = [i for i in in_period if i["status"] != "cancelled"]
        pending = [i for i in inv_data if i["status"] == "pending"]

        return {
            "total_revenue": sum(float(i["total"]) for i in active),
            "total_invoices": len(in_period),
            "pending_invoices": len(pending),
            "total_clients": clients.count if clients.count else len(clients.data or []),
            "total_products": products.count if products.count else len(products.data or []),
            "period": {"start": start_str, "end": end_str},
        }

    def get_top_products(self, user_id: str, period: str = "month", limit: int = 5) -> dict:
        sb = get_supabase()
        start, end = self._get_period_range(period)

        invoices = (
            sb.table("invoices")
            .select("id, status, created_at")
            .eq("user_id", user_id)
            .gte("created_at", start.isoformat())
            .lte("created_at", end.isoformat())
            .neq("status", "cancelled")
            .execute()
        )
        valid_ids = {i["id"] for i in (invoices.data or [])}

        items = (
            sb.table("invoice_items")
            .select("invoice_id, product_id, quantity, subtotal, products(name)")
            .execute()
        )

        stats = defaultdict(lambda: {"total_quantity": 0, "total_revenue": 0.0, "product_name": ""})
        for item in (items.data or []):
            if item["invoice_id"] not in valid_ids:
                continue
            pid = item["product_id"]
            stats[pid]["total_quantity"] += item["quantity"]
            stats[pid]["total_revenue"] += float(item["subtotal"])
            if item.get("products"):
                stats[pid]["product_name"] = item["products"]["name"]

        sorted_products = sorted(
            stats.items(), key=lambda x: x[1]["total_quantity"], reverse=True
        )[:limit]

        return {
            "products": [
                {
                    "product_id": pid,
                    "product_name": s["product_name"],
                    "total_quantity": s["total_quantity"],
                    "total_revenue": s["total_revenue"],
                }
                for pid, s in sorted_products
            ],
            "period": {"start": start.isoformat(), "end": end.isoformat()},
        }

    def get_revenue_over_time(self, user_id: str, period: str = "month", granularity: str = "day") -> dict:
        sb = get_supabase()
        start, end = self._get_period_range(period)

        invoices = (
            sb.table("invoices")
            .select("total, status, created_at")
            .eq("user_id", user_id)
            .gte("created_at", start.isoformat())
            .lte("created_at", end.isoformat())
            .neq("status", "cancelled")
            .order("created_at")
            .execute()
        )

        buckets = defaultdict(lambda: {"revenue": 0.0, "invoice_count": 0})
        for inv in (invoices.data or []):
            dt = datetime.fromisoformat(inv["created_at"].replace("Z", "+00:00"))
            if granularity == "day":
                key = dt.strftime("%Y-%m-%d")
            elif granularity == "week":
                key = dt.strftime("%G-W%V")
            elif granularity == "month":
                key = dt.strftime("%Y-%m")
            else:
                key = dt.strftime("%Y-%m-%d")
            buckets[key]["revenue"] += float(inv["total"])
            buckets[key]["invoice_count"] += 1

        data = [
            {"date": k, "revenue": v["revenue"], "invoice_count": v["invoice_count"]}
            for k, v in sorted(buckets.items())
        ]

        return {
            "data": data,
            "period": {"start": start.isoformat(), "end": end.isoformat()},
        }

    @staticmethod
    def _get_period_range(period: str) -> tuple[datetime, datetime]:
        now = datetime.now(timezone.utc)
        end = now.replace(hour=23, minute=59, second=59, microsecond=999999)
        if period == "today":
            start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        elif period == "week":
            start = end - timedelta(days=7)
        elif period == "month":
            start = end - timedelta(days=30)
        elif period == "year":
            start = end - timedelta(days=365)
        else:
            start = end - timedelta(days=30)
        return start, end
