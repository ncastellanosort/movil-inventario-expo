from domain.repositories.dashboard_repository import DashboardRepository


class GetRevenueOverTimeUseCase:
    def __init__(self, repository: DashboardRepository):
        self.repository = repository

    def execute(self, user_id: str, period: str = "month", granularity: str = "day") -> dict:
        valid_periods = ("today", "week", "month", "year")
        valid_granularities = ("day", "week", "month")
        if period not in valid_periods:
            raise ValueError(f"Invalid period '{period}'. Must be one of: {valid_periods}")
        if granularity not in valid_granularities:
            raise ValueError(f"Invalid granularity '{granularity}'. Must be one of: {valid_granularities}")
        return self.repository.get_revenue_over_time(user_id, period, granularity)
