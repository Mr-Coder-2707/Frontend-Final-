import { get } from "./client";
import type { DashboardData, ProductionData } from "./types";

export type DashboardPeriod = "all" | "y2025" | "y2024" | "last6" | "last3";

export const analyticsApi = {
  dashboard: (period: DashboardPeriod = "all", granularity: "monthly" | "quarterly" = "monthly") =>
    get<DashboardData>(`/analytics/dashboard?period=${period}&granularity=${granularity}`),
  production: (days: 7 | 30 | 90 = 30, lineId?: string) =>
    get<ProductionData>(`/analytics/production?days=${days}${lineId ? `&lineId=${lineId}` : ""}`),
};
