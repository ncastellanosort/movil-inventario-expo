import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useDeps } from "./AppContext";
import { GetSummaryUseCase } from "../../application/use-cases/dashboard/GetSummaryUseCase";
import { GetTopProductsUseCase } from "../../application/use-cases/dashboard/GetTopProductsUseCase";
import { GetRevenueOverTimeUseCase } from "../../application/use-cases/dashboard/GetRevenueOverTimeUseCase";
import { DashboardSummary, TopProduct, RevenuePoint } from "../../domain/repositories/IDashboardRepository";

export function useDashboard() {
  const { dashboardRepository } = useDeps();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [revenue, setRevenue] = useState<RevenuePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<{ summary?: string; topProducts?: string; revenue?: string }>({});
  const [period, setPeriod] = useState("month");

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrors({});

    const summaryUC = new GetSummaryUseCase(dashboardRepository);
    const topUC = new GetTopProductsUseCase(dashboardRepository);
    const revenueUC = new GetRevenueOverTimeUseCase(dashboardRepository);

    const results = await Promise.allSettled([
      summaryUC.execute(period),
      topUC.execute(period, 5),
      revenueUC.execute(period, "day"),
    ]);

    if (results[0].status === "fulfilled") {
      setSummary(results[0].value);
    } else {
      setErrors((prev) => ({ ...prev, summary: "Failed to load summary" }));
    }
    if (results[1].status === "fulfilled") {
      setTopProducts(results[1].value);
    } else {
      setErrors((prev) => ({ ...prev, topProducts: "Failed to load top products" }));
    }
    if (results[2].status === "fulfilled") {
      setRevenue(results[2].value);
    } else {
      setErrors((prev) => ({ ...prev, revenue: "Failed to load revenue data" }));
    }

    setLoading(false);
  }, [period, dashboardRepository]);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  return { summary, topProducts, revenue, loading, errors, period, setPeriod, refresh: loadData };
}
