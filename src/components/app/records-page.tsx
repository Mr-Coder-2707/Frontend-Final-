"use client";

import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Download } from "lucide-react";
import { recordsApi } from "@/lib/api/records";
import { useI18n } from "@/lib/i18n";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { UploadTab } from "./records-upload";

const CARD =
  "rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(22,36,27,0.05)]";
/** Numeric columns of the monthly records table, in display order. */
const RECORD_COLUMNS = [
  "fuel",
  "process",
  "electricity",
  "transport",
  "rawMaterials",
  "waste",
  "total",
  "energy",
  "output",
] as const;
/** Scope of each emission factor row — mirrors records.factors.rows in en/ar dictionaries. */
const FACTOR_SCOPES = [2, 1, 1, 1, 1, 3] as const;

/** Split "Jan 2025" / "يناير 2025" into month name + muted year. */
function splitMonthYear(label: string): { name: string; year: string } {
  const idx = label.lastIndexOf(" ");
  if (idx <= 0) return { name: label, year: "" };
  return { name: label.slice(0, idx), year: label.slice(idx + 1) };
}

function downloadSampleTemplate() {
  const blob = new Blob([recordsApi.templateContent()], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "carbona-sample-template.csv";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function RecordsPage() {
  const { t } = useI18n();

  return (
    <main className="px-4 py-6 lg:px-0">
      <PageHeader
        title={t("records.title")}
        description={t("app.pageDescriptions.records")}
        actions={
          <Button variant="outline" onClick={downloadSampleTemplate}>
            <Download className="size-4" />
            {t("records.sampleTemplate")}
          </Button>
        }
      />
      <div className="lg:px-8">
        <Tabs defaultValue="upload" className="mt-6 gap-6">
          <TabsList className="w-full justify-start overflow-x-auto scroll-slim sm:w-fit">
            <TabsTrigger value="upload">{t("records.tabs.upload")}</TabsTrigger>
            <TabsTrigger value="all">{t("records.tabs.all")}</TabsTrigger>
            <TabsTrigger value="validation">{t("records.tabs.validation")}</TabsTrigger>
            <TabsTrigger value="factors">{t("records.tabs.factors")}</TabsTrigger>
          </TabsList>
          <TabsContent value="upload">
            <UploadTab />
          </TabsContent>
          <TabsContent value="all">
            <AllRecordsTab />
          </TabsContent>
          <TabsContent value="validation">
            <ValidationTab />
          </TabsContent>
          <TabsContent value="factors">
            <FactorsTab />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}

function AllRecordsTab() {
  const { t, formatNumber, formatMonth } = useI18n();
  const recordsQuery = useQuery({ queryKey: ["records"], queryFn: () => recordsApi.list() });
  const records = recordsQuery.data ?? [];

  return (
    <section className={cn(CARD, "p-5")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold">{t("records.all.title")}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{t("records.all.subtitle")}</p>
        </div>
        <Button asChild variant="outline" size="sm">
          {recordsApi.exportUrl() ? (
            <a href={recordsApi.exportUrl() ?? undefined} download>
              <Download className="size-4" />
              {t("records.all.export")}
            </a>
          ) : (
            <button type="button" disabled title={t("common.serviceUnavailable")}>
              <Download className="size-4" />
              {t("records.all.export")}
            </button>
          )}
        </Button>
      </div>

      <div className="mt-4">
        {recordsQuery.isPending ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : recordsQuery.isError ? (
          <QueryErrorBox message={t("common.error")} onRetry={() => void recordsQuery.refetch()} />
        ) : records.length === 0 ? (
          <EmptyState title={t("records.all.empty")} />
        ) : (
          <div className="max-h-[480px] overflow-y-auto overscroll-contain scroll-slim rounded-lg border border-border">
            <table className="w-full text-sm">
              <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_0_var(--border)]">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-start">{t("records.all.month")}</TableHead>
                  {RECORD_COLUMNS.map((col) => (
                    <TableHead key={col} className="text-end">
                      {t(`records.all.${col}`)}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record) => {
                  const { name, year } = splitMonthYear(formatMonth(record.month, false));
                  return (
                    <TableRow key={record.month}>
                      <TableCell className="font-medium">
                        {name}
                        {year && <span className="text-xs font-normal text-muted-foreground"> {year}</span>}
                      </TableCell>
                      {RECORD_COLUMNS.map((col) => (
                        <TableCell
                          key={col}
                          className={cn(
                            "text-end tabular-nums",
                            col === "total" && "font-semibold",
                          )}
                        >
                          {formatNumber(record[col], { maximumFractionDigits: 1 })}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })}
              </TableBody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function ValidationTab() {
  const { t } = useI18n();
  const validationQuery = useQuery({ queryKey: ["validation"], queryFn: () => recordsApi.validation() });
  const checks = validationQuery.data?.checks ?? [];
  const findingGroups = (validationQuery.data?.findings ?? []).filter((group) => group.items.length > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className={cn(CARD, "p-5")}>
        <h3 className="text-[15px] font-semibold">{t("records.validation.title")}</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{t("records.validation.subtitle")}</p>
        <div className="mt-4">
          {validationQuery.isPending ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : validationQuery.isError ? (
            <QueryErrorBox message={t("common.error")} onRetry={() => void validationQuery.refetch()} />
          ) : (
            <ul className="divide-y divide-border">
              {checks.map((check) => (
                <li key={check.labelKey} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  {check.ok ? (
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-forest-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{t(check.labelKey)}</p>
                    <p className={cn("text-sm", check.ok ? "text-muted-foreground" : "text-destructive/90")}>
                      {t(check.detailKey, check.params)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className={cn(CARD, "p-5")}>
        <h3 className="text-[15px] font-semibold">{t("records.validation.findingsTitle")}</h3>
        <div className="mt-4">
          {findingGroups.length === 0 ? (
            <EmptyState
              className="border-0 bg-transparent"
              title={t("records.validation.noFindings")}
              description={t("records.validation.noFindingsDesc")}
            />
          ) : (
            <div className="max-h-[360px] divide-y divide-border overflow-y-auto overscroll-contain scroll-slim">
              {findingGroups.map((group) => (
                <div key={group.upload} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium" title={group.upload}>
                      {group.upload}
                    </p>
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {t("records.validation.findings", { n: group.items.length })}
                    </span>
                  </div>
                  <ul className="mt-1.5 space-y-1">
                    {group.items.map((item, i) => (
                      <li key={`${item.row}-${item.field}-${i}`} className="text-xs text-muted-foreground">
                        {t("records.upload.findingRow", {
                          row: item.row,
                          field: item.field,
                          message: item.message,
                        })}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function FactorsTab() {
  const { t } = useI18n();
  return (
    <section className={cn(CARD, "p-5")}>
      <h3 className="text-[15px] font-semibold">{t("records.factors.title")}</h3>
      <p className="mt-0.5 text-xs text-muted-foreground">{t("records.factors.subtitle")}</p>
      <div className="mt-4 overflow-x-auto scroll-slim rounded-lg border border-border">
        <table className="w-full text-sm">
          <TableHeader className="bg-card">
            <TableRow className="hover:bg-transparent">
              <TableHead className="text-start">{t("records.factors.activity")}</TableHead>
              <TableHead className="text-start">{t("records.factors.unit")}</TableHead>
              <TableHead className="text-start">{t("records.factors.factor")}</TableHead>
              <TableHead className="text-end">{t("records.factors.scope")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {FACTOR_SCOPES.map((scope, i) => (
              <TableRow key={i}>
                <TableCell className="font-medium">{t(`records.factors.rows.${i}.activity`)}</TableCell>
                <TableCell className="text-muted-foreground">{t(`records.factors.rows.${i}.unit`)}</TableCell>
                <TableCell className="tabular-nums">{t(`records.factors.rows.${i}.factor`)}</TableCell>
                <TableCell className="text-end">
                  <span className="inline-flex items-center rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-forest-700 dark:text-emerald-300">
                    {t(`common.scopes.${scope}`)}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </table>
      </div>
    </section>
  );
}

function QueryErrorBox({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3">
      <p className="flex items-center gap-2 text-sm font-medium text-destructive">
        <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
        {message}
      </p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        {t("common.retry")}
      </Button>
    </div>
  );
}
