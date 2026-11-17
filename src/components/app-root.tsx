"use client";

import { useEffect } from "react";
import { AnimatePresence } from "framer-motion";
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
import { SplashScreen } from "@/components/shared/splash-screen";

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

  useEffect(() => {
    if (status === "loading") void load();
  }, [status, load]);

  // Signed-in users never see auth screens; signed-out users never see the app.
  const isAuthRoute = AUTH_ROUTES.includes(route);
  const isAppRoute = route in APP_ROUTES;

  // Hand the boot splash over to React as soon as the app root is live.
  useEffect(() => {
    (window as unknown as { __carbonaDismissBoot?: () => void }).__carbonaDismissBoot?.();
  }, []);

  useEffect(() => {
    if (status === "authenticated" && isAuthRoute) navigate("/dashboard", true);
  }, [status, isAuthRoute, route]);

  useEffect(() => {
    if (status === "unauthenticated" && isAppRoute) navigate("/login", true);
  }, [status, isAppRoute, route]);

  const showSplash =
    status === "loading" ||
    (isAuthRoute && status === "authenticated") ||
    (isAppRoute && status === "unauthenticated");

  return (
    <>
      {/* Branded splash while the session resolves or a redirect is pending.
          AnimatePresence keeps it mounted through its fade-out exit, so the
          underlying screen reveals smoothly rather than snapping. */}
      <AnimatePresence>{showSplash && <SplashScreen key="carbona-splash" />}</AnimatePresence>

      {!showSplash && (
        // Public landing
        route === "/" || route === "" ? (
          <LandingPage />
        ) : // Auth screens
        isAuthRoute ? (
          <AuthPages route={route} />
        ) : // Protected app routes
        isAppRoute ? (
          <AppShell>{APP_ROUTES[route]()}</AppShell>
        ) : (
          <NotFound />
        )
      )}
    </>
  );
}
