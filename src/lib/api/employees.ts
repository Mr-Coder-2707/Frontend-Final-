import { get, post, patch, del } from "./client";
import type { Employee, InviteCode, AddEmployeeRequest, UpdateEmployeeRequest } from "./types";

export const employeesApi = {
  list: () => get<{ employees: Employee[]; stats: { total: number; pending: number; active: number } }>(
    "/admin/employees",
  ),
  add: (body: AddEmployeeRequest) => post<{ employee: Employee; invite: InviteCode }>("/admin/employees", body),
  update: (id: string, body: UpdateEmployeeRequest) => patch<{ employee: Employee }>(`/admin/employees/${id}`, body),
  setStatus: (id: string, status: "ACTIVE" | "PENDING" | "INACTIVE") =>
    patch<{ employee: Employee }>(`/admin/employees/${id}/status`, { status }),
  remove: (id: string) => del<{ ok: true }>(`/admin/employees/${id}`),
};
