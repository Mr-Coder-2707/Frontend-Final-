/** Typed API models — shared between the API layer and UI components. */

import type { ThemeSkin } from "@/lib/skins";

export type Role = "COMPANY_ADMIN" | "MANAGER" | "ANALYST" | "VIEWER";
export type UserStatus = "ACTIVE" | "PENDING" | "INACTIVE";

export type Company = {
  id: string;
  name: string;
  industry: string;
  location: string;
  size: string;
  taxRegistration: string;
  createdAt: string;
};

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  status: UserStatus;
  preferences: UserPreferences;
  companyId: string;
  company: Company;
};

export type UserPreferences = {
  theme?: "light" | "dark" | "system";
  dateFormat?: string;
  language?: "en" | "ar";
  skin?: ThemeSkin;
  /**
   * Profile photo, stored as a small square data URL (downscaled client-side
   * before upload). Lives in the flexible preferences JSON column so avatars
   * need no schema migration.
   */
  avatar?: string;
  notifyProduction?: boolean;
  notifyReport?: boolean;
  notifyInsights?: boolean;
};

export type Employee = {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  status: UserStatus;
  joinedAt: string;
};

export type InviteCode = {
  id: string;
  code: string;
  used: boolean;
  createdAt: string;
};

// ---------------------------------------------------------------- records
export type MonthlyRecord = {
  month: string;
  fuel: number;
  process: number;
  electricity: number;
  transport: number;
  rawMaterials: number;
  waste: number;
  energy: number;
  output: number;
  total: number;
};

export type ValidationFinding = {
  row: number;
  field: string;
  message: string;
};

export type UploadFile = {
  id: string;
  filename: string;
  fileType: string;
  sizeKb: number;
  status: "processed" | "failed";
  rowsAdded: number;
  findings: ValidationFinding[];
  createdAt: string;
  uploadedBy: string;
};

export type ValidationCheck = {
  labelKey: string;
  ok: boolean;
  detailKey: string;
  params: Record<string, string | number>;
};

export type EmissionFactor = {
  activity: string;
  unit: string;
  factor: string;
  scope: 1 | 2 | 3;
};

// ---------------------------------------------------------------- analytics
export type Kpis = {
  totalCo2: number;
  scope1: number;
  scope2: number;
  scope3: number;
  reductionPct: number;
  reductionAbs: number;
  energy: number;
  energyDeltaPct: number;
  output: number;
  outputDeltaPct: number;
  intensity: number;
};

export type TrendPoint = { label: string; scope1: number; scope2: number; scope3: number };
export type SourceSlice = { key: string; value: number; pct: number };
export type EnergyPoint = { label: string; electricity: number; thermal: number };

export type Insight = {
  kind: "info" | "success" | "warning";
  titleKey: string;
  textKey: string;
  params: Record<string, string | number>;
};

export type Recommendation = {
  titleKey: string;
  textKey: string;
  savingsPerYear: number;
  effort: "high" | "medium" | "low";
  image: string;
};

export type ActivityLogEntry = {
  id: string;
  activity: string;
  details: string;
  status: string;
  createdAt: string;
};

export type DashboardData = {
  kpis: Kpis;
  trend: { granularity: "monthly" | "quarterly"; points: TrendPoint[] };
  sources: SourceSlice[];
  energy: EnergyPoint[];
  insights: Insight[];
  recommendations: Recommendation[];
  activity: ActivityLogEntry[];
  months: { first: string; last: string; count: number };
};

// ---------------------------------------------------------------- production
export type ProductionKpis = {
  energy: number;
  energyDeltaPct: number;
  co2: number;
  co2DeltaPct: number;
  output: number;
  outputDeltaPct: number;
  intensity: number;
  intensityDeltaPct: number;
};

export type LineSummary = {
  id: string;
  name: string;
  energy: number;
  co2: number;
  output: number | null;
  efficiency: number;
  status: "RUNNING" | "WARNING" | "MAINTENANCE";
};

export type ProductionData = {
  kpis: ProductionKpis;
  daily: { date: string; energy: number; co2: number }[];
  lines: LineSummary[];
  alerts: { id: string; titleKey: string; params: Record<string, string | number>; severity: "warning" | "info" }[];
};

// ---------------------------------------------------------------- reports
export type ReportType = "footprint" | "energy" | "sustainability" | "compliance";

export type ReportSummary = {
  id: string;
  title: string;
  type: ReportType;
  periodStart: string;
  periodEnd: string;
  scopes: string;
  createdAt: string;
  createdByName: string;
};

export type ReportContent = {
  kpis: { totalCo2: number; scope1: number; scope2: number; scope3: number; energy: number; output: number; intensity: number };
  monthly: { label: string; scope1: number; scope2: number; scope3: number }[];
  recommendations?: { titleKey: string; textKey: string; savingsPerYear: number; effort: string; image: string }[];
  insights?: { kind: string; titleKey: string; textKey: string; params: Record<string, string | number> }[];
  includeCharts: boolean;
  includeRecommendations: boolean;
  includeInsights: boolean;
};

export type ReportFull = ReportSummary & { content: ReportContent };

// ---------------------------------------------------------------- notifications
export type Notification = {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};

// ---------------------------------------------------------------- ai
export type AiMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

export type Conversation = {
  id: string;
  title: string;
  updatedAt: string;
  messages: AiMessage[];
};

// ---------------------------------------------------------------- requests
export type LoginRequest = { email: string; password: string; remember: boolean };
export type RegisterCompanyRequest = {
  company: { name: string; industry: string; taxRegistration: string; location: string; size: string };
  admin: { name: string; email: string; password: string };
};
export type RegisterEmployeeRequest = {
  code: string;
  name: string;
  email: string;
  password: string;
};
export type AddEmployeeRequest = { name: string; email: string; role: Role; department: string };
export type UpdateEmployeeRequest = { name?: string; role?: Role; department?: string };
export type ReportConfigRequest = {
  type: ReportType;
  periodStart: string;
  periodEnd: string;
  scopes: string;
  includeCharts: boolean;
  includeRecommendations: boolean;
  includeInsights: boolean;
};
