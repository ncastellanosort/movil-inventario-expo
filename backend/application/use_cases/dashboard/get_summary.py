from domain.repositories.dashboard_repository import DashboardRepository


class GetSummaryUseCase:
    def __init__(self, repository: DashboardRepository):
        self.repository = repository

    def execute(self, user_id: str, period: str = "month") -> dict:
        return self.repository.get_summary(user_id, period)
