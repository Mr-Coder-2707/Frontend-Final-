import { get, post } from "./client";
import type { ReportFull, ReportSummary, ReportConfigRequest } from "./types";

export const reportsApi = {
  create: (body: ReportConfigRequest) => post<ReportFull>("/reports", body),
  list: () => get<ReportSummary[]>("/reports"),
  get: (id: string) => get<ReportFull>(`/reports/${id}`),
  remove: (id: string) =>
    fetch(`/api/reports/${id}`, { method: "DELETE", credentials: "include" }).then((r) => {
      if (!r.ok) throw new Error("REQUEST_FAILED");
      return true;
    }),
};
