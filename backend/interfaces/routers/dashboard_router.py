from fastapi import APIRouter, Depends, HTTPException, Query

from application.use_cases.dashboard.get_summary import GetSummaryUseCase
from application.use_cases.dashboard.get_top_products import GetTopProductsUseCase
from application.use_cases.dashboard.get_revenue_over_time import GetRevenueOverTimeUseCase
from infrastructure.supabase.dashboard_repository import DashboardRepository
from interfaces.dependencies.auth import get_current_user
from interfaces.schemas.dashboard_schemas import (
    DashboardSummaryResponse,
    TopProductsResponse,
    RevenueOverTimeResponse,
)

router = APIRouter()
dashboard_repository = DashboardRepository()


@router.get("/summary", response_model=DashboardSummaryResponse)
def get_summary(
    period: str = Query("month"),
    current_user: dict = Depends(get_current_user),
):
    use_case = GetSummaryUseCase(dashboard_repository)
    return use_case.execute(current_user["user_id"], period)


@router.get("/top-products", response_model=TopProductsResponse)
def get_top_products(
    period: str = Query("month"),
    limit: int = Query(5, ge=1, le=20),
    current_user: dict = Depends(get_current_user),
):
    use_case = GetTopProductsUseCase(dashboard_repository)
    return use_case.execute(current_user["user_id"], period, limit)


@router.get("/revenue-over-time", response_model=RevenueOverTimeResponse)
def get_revenue_over_time(
    period: str = Query("month"),
    granularity: str = Query("day"),
    current_user: dict = Depends(get_current_user),
):
    use_case = GetRevenueOverTimeUseCase(dashboard_repository)
    try:
        return use_case.execute(current_user["user_id"], period, granularity)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
