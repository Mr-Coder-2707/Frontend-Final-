"use client";

import { useEffect } from "react";
import { useRoute, navigate } from "@/lib/router";
import { useSession } from "@/store/session";
import { LandingPage } from "@/components/site/landing";
import { AuthPages } from "@/components/auth/auth-pages";
import { AppShell } from "@/components/app/app-shell";
import { DashboardPage } from "@/components/app/dashboard-page";
import { RecordsPage } from "@/components/app/records-page";
import { ProductionPage } from "@/components/app/production-page";
import { ReportsPage } from "@/components/app/reports-page";
import { AiAssistantPage } from "@/components/app/ai-assistant-page";
import { AdminPage } from "@/components/app/admin-page";
import { SettingsPage } from "@/components/app/settings-page";
import { NotFound } from "@/components/shared/not-found";
import { useI18n } from "@/lib/i18n";

const AUTH_ROUTES = ["/login", "/register/type", "/register/company", "/register/employee", "/forgot-password"];

const APP_ROUTES: Record<string, () => React.ReactNode> = {
  "/dashboard": () => <DashboardPage />,
  "/admin/employees": () => <AdminPage />,
  "/records": () => <RecordsPage />,
  "/production": () => <ProductionPage />,
  "/reports": () => <ReportsPage />,
  "/ai-assistant": () => <AiAssistantPage />,
  "/settings": () => <SettingsPage />,
};

export function AppRoot() {
  const route = useRoute();
  const status = useSession((s) => s.status);
  const load = useSession((s) => s.load);
  const { t } = useI18n();

  useEffect(() => {
    if (status === "loading") void load();
  }, [status, load]);

  // Signed-in users never see auth screens; signed-out users never see the app.
  const isAuthRoute = AUTH_ROUTES.includes(route);
  const isAppRoute = route in APP_ROUTES;

  useEffect(() => {
    if (status === "authenticated" && isAuthRoute) navigate("/dashboard", true);
  }, [status, isAuthRoute, route]);

  useEffect(() => {
    if (status === "unauthenticated" && isAppRoute) navigate("/login", true);
  }, [status, isAppRoute, route]);

  if (status === "loading" || (isAuthRoute && status === "authenticated") || (isAppRoute && status === "unauthenticated")) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
          <span className="size-7 animate-spin rounded-full border-2 border-forest-700 border-t-transparent" aria-hidden="true" />
          <span className="text-sm text-muted-foreground">{t("common.loading")}</span>
        </div>
      </div>
    );
  }

  // Public landing
  if (route === "/" || route === "") return <LandingPage />;

  // Auth screens
  if (isAuthRoute) return <AuthPages route={route} />;

  // Protected app routes
  if (isAppRoute) return <AppShell>{APP_ROUTES[route]()}</AppShell>;

  return <NotFound />;
}
