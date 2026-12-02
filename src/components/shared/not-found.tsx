"use client";

import { useI18n } from "@/lib/i18n";
import { navigate } from "@/lib/router";
import { Button } from "@/components/ui/button";
import { useSession } from "@/store/session";

export function NotFound() {
  const { t } = useI18n();
  const status = useSession((s) => s.status);
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <p className="display text-6xl font-semibold text-forest-800 dark:text-emerald-400">404</p>
      <h1 className="text-xl font-semibold text-foreground">{t("notFound.title")}</h1>
      <p className="max-w-sm text-sm text-muted-foreground">{t("notFound.desc")}</p>
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => navigate("/")}>
          {t("notFound.goHome")}
        </Button>
        {status === "authenticated" && (
          <Button onClick={() => navigate("/dashboard")}>{t("notFound.goDashboard")}</Button>
        )}
      </div>
    </div>
  );
}
