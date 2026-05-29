from domain.repositories.dashboard_repository import DashboardRepository


class GetTopProductsUseCase:
    def __init__(self, repository: DashboardRepository):
        self.repository = repository

    def execute(self, user_id: str, period: str = "month", limit: int = 5) -> dict:
        return self.repository.get_top_products(user_id, period, limit)
