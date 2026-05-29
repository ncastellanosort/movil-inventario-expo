from abc import ABC, abstractmethod


class DashboardRepository(ABC):
    @abstractmethod
    def get_summary(self, user_id: str, period: str = "month") -> dict:
        ...

    @abstractmethod
    def get_top_products(self, user_id: str, period: str = "month", limit: int = 5) -> dict:
        ...

    @abstractmethod
    def get_revenue_over_time(self, user_id: str, period: str = "month", granularity: str = "day") -> dict:
        ...
