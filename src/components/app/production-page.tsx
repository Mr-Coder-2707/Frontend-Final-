"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Cloud, Factory, Info, TrendingDown, Zap } from "lucide-react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { analyticsApi } from "@/lib/api/analytics";
import type { ProductionData } from "@/lib/api/types";
import { useI18n } from "@/lib/i18n";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, IconCircle, KpiCard, StatusBadge } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

const CARD = "rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(22,36,27,0.05)]";
const EFFICIENCY_TARGET = 85;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const round1 = (value: number) => Math.round(value * 10) / 10;

export function ProductionPage() {
  const { t, lang } = useI18n();
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [lineId, setLineId] = useState<string | undefined>(undefined);

  const productionQuery = useQuery({
    queryKey: ["production", days, lineId ?? "all"],
    queryFn: () => analyticsApi.production(days, lineId),
  });
  const data = productionQuery.data;
  const locale = lang === "ar" ? "ar-EG" : "en-US";
  const dayFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }),
    [locale],
  );
  const formatDay = (iso: string) => dayFormatter.format(new Date(`${iso}T00:00:00`));

  const selectedLine = data?.lines.find((line) => line.id === lineId);
  const chartLinesLabel = lineId ? selectedLine?.name ?? "" : t("production.chart.allLines");

  const resolveAlertText = (
    key: string,
    params: Record<string, string | number>,
  ): string => {
    const direct = t(key, params);
    if (direct !== key) return direct;
    // Backend may return the short key ("alerts.efficiencyBelow") — resolve it
    // under the production namespace.
    return t(`production.${key}`, params);
  };

  const lineOptions = data?.lines ?? [];

  return (
    <main className="px-4 py-6 lg:px-0">
      <PageHeader
        title={t("production.title")}
        description={t("app.pageDescriptions.production")}
        actions={
          <>
            <Select value={String(days)} onValueChange={(value) => setDays(Number(value) as 7 | 30 | 90)}>
              <SelectTrigger className="w-[150px]" aria-label={t("production.dateRange")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">{t("production.ranges.d7")}</SelectItem>
                <SelectItem value="30">{t("production.ranges.d30")}</SelectItem>
                <SelectItem value="90">{t("production.ranges.d90")}</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={lineId ?? "all"}
              onValueChange={(value) => setLineId(value === "all" ? undefined : value)}
            >
              <SelectTrigger className="w-[190px]" aria-label={t("production.line")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("production.allLines")}</SelectItem>
                {lineOptions.map((line) => (
                  <SelectItem key={line.id} value={line.id}>
                    {line.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
      />

      <div className="lg:px-8">
        {productionQuery.isPending ? (
          <LoadingSkeleton />
        ) : productionQuery.isError || !data ? (
          <ErrorState onRetry={() => void productionQuery.refetch()} />
        ) : (
          <div className="mt-6 space-y-4">
            <KpiSection data={data} />
            <ChartCard data={data} linesLabel={chartLinesLabel} formatDay={formatDay} />
            <TelemetryStatusCard />
            <LinesCard data={data} selectedLineId={lineId} onSelect={setLineId} />
            <AlertsCard data={data} resolveAlertText={resolveAlertText} />
          </div>
        )}
      </div>
    </main>
  );
}

function LoadingSkeleton() {
  return (
    <div className="mt-6 space-y-4" aria-hidden="true">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[110px] rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-[380px] rounded-xl" />
      <Skeleton className="h-[360px] rounded-xl" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-[320px] rounded-xl" />
        <Skeleton className="h-[320px] rounded-xl" />
      </div>
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <div className="mt-6 rounded-xl border border-destructive/40 bg-destructive/5 p-8 text-center">
      <AlertTriangle className="mx-auto size-6 text-destructive" aria-hidden="true" />
      <p className="mt-2 text-sm font-medium text-destructive">{t("common.error")}</p>
      <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
        {t("common.retry")}
      </Button>
    </div>
  );
}

function KpiSection({ data }: { data: ProductionData }) {
  const { t, formatNumber } = useI18n();
  const kpis = data.kpis;
  return (
    <section aria-label={t("production.title")} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        icon={<Zap className="size-5" />}
        label={t("production.kpis.energy")}
        value={formatNumber(kpis.energy, { maximumFractionDigits: 0 })}
        unit={t("common.units.mwh")}
        delta={{ value: -round1(kpis.energyDeltaPct) }}
        deltaGoodWhenDown
        sub={t("production.kpis.vsPrevious")}
      />
      <KpiCard
        icon={<Cloud className="size-5" />}
        label={t("production.kpis.co2")}
        value={formatNumber(kpis.co2, { maximumFractionDigits: 0 })}
        unit={t("common.units.tco2e")}
        delta={{ value: -round1(kpis.co2DeltaPct) }}
        deltaGoodWhenDown
        sub={t("production.kpis.vsPrevious")}
      />
      <KpiCard
        icon={<Factory className="size-5" />}
        label={t("production.kpis.output")}
        value={formatNumber(kpis.output, { maximumFractionDigits: 0 })}
        unit={t("common.units.tonnes")}
        delta={{ value: round1(kpis.outputDeltaPct) }}
        sub={t("production.kpis.vsPrevious")}
      />
      <KpiCard
        icon={<TrendingDown className="size-5" />}
        label={t("production.kpis.intensity")}
        value={formatNumber(kpis.intensity, { maximumFractionDigits: 2 })}
        unit={t("production.kpis.unitIntensity")}
        delta={{ value: -round1(kpis.intensityDeltaPct) }}
        deltaGoodWhenDown
        sub={t("production.kpis.vsPrevious")}
      />
    </section>
  );
}

function ChartCard({
  data,
  linesLabel,
  formatDay,
}: {
  data: ProductionData;
  linesLabel: string;
  formatDay: (iso: string) => string;
}) {
  const { t, dir, formatNumber, formatCompact } = useI18n();
  const rtl = dir === "rtl";

  return (
    <section className={cn(CARD, "overflow-hidden p-5")}>
      <h3 className="text-[15px] font-semibold">{t("production.chart.title")}</h3>
      <p className="mt-0.5 text-xs text-muted-foreground">
        {t("production.chart.subtitle", { lines: linesLabel })}
      </p>

      {data.daily.length === 0 ? (
        <div className="mt-4">
          <EmptyState title={t("dashboard.empty")} />
        </div>
      ) : (
        <div className="mt-4 h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data.daily} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => formatDay(String(value))}
                tickLine={false}
                axisLine={{ stroke: "var(--border)" }}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                minTickGap={28}
                reversed={rtl}
              />
              <YAxis
                yAxisId="energy"
                width={44}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickFormatter={(value) => formatCompact(Number(value))}
                orientation={rtl ? "right" : "left"}
              />
              <YAxis
                yAxisId="co2"
                width={44}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickFormatter={(value) => formatCompact(Number(value))}
                orientation={rtl ? "left" : "right"}
              />
              <Tooltip
                cursor={{ fill: "var(--accent)", fillOpacity: 0.5 }}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 10,
                  fontSize: 12,
                  color: "var(--card-foreground)",
                  boxShadow: "0 4px 12px rgba(22,36,27,0.10)",
                }}
                labelStyle={{ color: "var(--muted-foreground)", marginBottom: 4 }}
                itemStyle={{ color: "var(--card-foreground)" }}
                formatter={(value, name) => [formatNumber(Number(value), { maximumFractionDigits: 1 }), String(name)]}
                labelFormatter={(label) => formatDay(String(label))}
              />
              <Bar
                yAxisId="energy"
                dataKey="energy"
                name={t("production.chart.legend.energy")}
                fill="var(--chart-5)"
                radius={[3, 3, 0, 0]}
                maxBarSize={14}
                opacity={0.9}
              />
              <Line
                yAxisId="co2"
                type="monotone"
                dataKey="co2"
                name={t("production.chart.legend.co2")}
                stroke="var(--chart-3)"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
        <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-2.5 rounded-[3px] bg-chart-5" aria-hidden="true" />
          {t("production.chart.legend.energy")}
        </span>
        <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <span className="h-0.5 w-4 rounded-full bg-chart-3" aria-hidden="true" />
          {t("production.chart.legend.co2")}
        </span>
      </div>
    </section>
  );
}

function TelemetryStatusCard() {
  const { t } = useI18n();
  return (
    <section className={cn(CARD, "p-5")} aria-labelledby="telemetry-status-title">
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-muted p-2 text-muted-foreground"><Cloud className="size-5" aria-hidden="true" /></div>
        <div>
          <h3 id="telemetry-status-title" className="text-[15px] font-semibold">{t("production.monitor.title")}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{t("production.monitor.unavailable")}</p>
        </div>
      </div>
    </section>
  );
}

function LinesCard({
  data,
  selectedLineId,
  onSelect,
}: {
  data: ProductionData;
  selectedLineId?: string;
  onSelect: (lineId?: string) => void;
}) {
  const { t, formatNumber } = useI18n();

  const toggleLine = (id: string) => onSelect(selectedLineId === id ? undefined : id);

  return (
    <section className={cn(CARD, "p-5")}>
      <h3 className="text-[15px] font-semibold">{t("production.lines.title")}</h3>
      <p className="mt-0.5 text-xs text-muted-foreground">{t("production.lines.subtitle")}</p>

      <div className="mt-4 overflow-x-auto scroll-slim rounded-lg border border-border">
        <table className="w-full text-sm">
          <TableHeader className="bg-card">
            <TableRow className="hover:bg-transparent">
              <TableHead className="text-start">{t("production.lines.colName")}</TableHead>
              <TableHead className="text-end">{t("production.lines.colEnergy")}</TableHead>
              <TableHead className="text-end">{t("production.lines.colCo2")}</TableHead>
              <TableHead className="text-end">{t("production.lines.colOutput")}</TableHead>
              <TableHead className="text-start">{t("production.lines.colEfficiency")}</TableHead>
              <TableHead className="text-end">{t("production.lines.colStatus")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.lines.map((line) => {
              const selected = selectedLineId === line.id;
              return (
                <TableRow
                  key={line.id}
                  data-state={selected ? "selected" : undefined}
                  tabIndex={0}
                  aria-selected={selected}
                  onClick={() => toggleLine(line.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleLine(line.id);
                    }
                  }}
                  className="cursor-pointer hover:bg-accent/40 data-[state=selected]:bg-accent/40"
                >
                  <TableCell className="font-medium">{line.name}</TableCell>
                  <TableCell className="text-end tabular-nums">
                    {formatNumber(line.energy, { maximumFractionDigits: 0 })}
                  </TableCell>
                  <TableCell className="text-end tabular-nums">
                    {formatNumber(line.co2, { maximumFractionDigits: 0 })}
                  </TableCell>
                  <TableCell className="text-end tabular-nums">
                    {line.output === null ? (
                      <span className="text-muted-foreground">–</span>
                    ) : (
                      formatNumber(line.output, { maximumFractionDigits: 0 })
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <EfficiencyBar value={line.efficiency} label={`${line.name} · ${t("production.lines.colEfficiency")}`} />
                      <span className="text-sm tabular-nums">
                        {formatNumber(line.efficiency, { maximumFractionDigits: 0 })}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-end">
                    <StatusBadge status={line.status} label={t(`common.status.${line.status}`)} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </table>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">{t("production.lines.note")}</p>
    </section>
  );
}

function EfficiencyBar({ value, label }: { value: number; label: string }) {
  const pct = clamp(value, 0, 100);
  return (
    <div
      className="h-2 w-24 overflow-hidden rounded-full bg-muted"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      aria-label={label}
    >
      <div
        className={cn("h-full rounded-full", value < EFFICIENCY_TARGET ? "bg-gold" : "bg-forest-600")}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function AlertsCard({
  data,
  resolveAlertText,
}: {
  data: ProductionData;
  resolveAlertText: (key: string, params: Record<string, string | number>) => string;
}) {
  const { t } = useI18n();
  const alerts = data.alerts;

  return (
    <section className={cn(CARD, "p-5")}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[15px] font-semibold">{t("production.alerts.title")}</h3>
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
            alerts.length > 0 ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground",
          )}
        >
          {t("production.alerts.activeCount", { n: alerts.length })}
        </span>
      </div>

      <div className="mt-3">
        {alerts.length === 0 ? (
          <EmptyState className="border-0 bg-transparent py-8" title={t("production.alerts.empty")} />
        ) : (
          <ul className="divide-y divide-border">
            {alerts.map((alert) => (
              <li key={alert.id} className="flex items-center gap-3 py-3 first:pt-1 last:pb-0">
                <IconCircle tone={alert.severity === "warning" ? "gold" : "blue"} className="size-9">
                  {alert.severity === "warning" ? (
                    <AlertTriangle className="size-4" />
                  ) : (
                    <Info className="size-4" />
                  )}
                </IconCircle>
                <p className="min-w-0 text-sm font-medium">{resolveAlertText(alert.titleKey, alert.params)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
