import { del, get, post } from "./client";
import type { ReportFull, ReportSummary, ReportConfigRequest } from "./types";

export const reportsApi = {
  create: (body: ReportConfigRequest) => post<ReportFull>("/reports", body),
  list: () => get<ReportSummary[]>("/reports"),
  get: (id: string) => get<ReportFull>(`/reports/${id}`),
  remove: (id: string) => del<void>(`/reports/${id}`),
};
