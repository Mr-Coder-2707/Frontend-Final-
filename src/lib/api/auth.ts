import { get, post } from "./client";
import type { SessionUser, RegisterCompanyRequest, RegisterEmployeeRequest, LoginRequest } from "./types";

export const authApi = {
  me: () => get<SessionUser>("/auth/me"),
  login: (body: LoginRequest) => post<SessionUser>("/auth/login", body),
  logout: () => post<{ ok: true }>("/auth/logout"),
  demoLogin: (role: "admin" | "analyst") => post<SessionUser>("/auth/demo-login", { role }),
  registerCompany: (body: RegisterCompanyRequest) => post<SessionUser>("/auth/register/company", body),
  registerEmployee: (body: RegisterEmployeeRequest) => post<SessionUser>("/auth/register/employee", body),
};
