import { cn } from "@/lib/utils";
import { Zap, Fuel, Truck } from "lucide-react";

/* Shared micro-UI primitives — namethatui-style product demos */

export function MockWindow({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-sand-200 bg-white shadow-[0_1px_2px_rgba(22,36,27,0.05)]",
        className
      )}
    >
      <div className="flex items-center gap-2 border-b border-sand-200/90 bg-sand-100/60 px-3 py-2">
        <span className="flex gap-1" aria-hidden>
          <span className="size-2 rounded-full bg-sand-300" />
          <span className="size-2 rounded-full bg-sand-300" />
          <span className="size-2 rounded-full bg-sand-300" />
        </span>
        <span className="ml-1 font-mono text-[10px] font-medium tracking-wide text-muted-foreground">
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

export function ScopeTag({ scope }: { scope: string }) {
  return (
    <span className="inline-flex items-center rounded-[5px] border border-forest-800/15 bg-secondary px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-forest-800">
      {scope}
    </span>
  );
}

/* 01 — Emissions calculation table */
export function CalcMock({ compact = false }: { compact?: boolean }) {
  const rows = [
    { scope: "Scope 1", src: "Fuel combustion", val: "1,842" },
    { scope: "Scope 2", src: "Purchased electricity", val: "3,209" },
    { scope: "Scope 3", src: "Upstream freight", val: "1,164" },
    { scope: "Scope 3", src: "Purchased goods", val: "4,453" },
  ];
  const total = 10668;
  const bars = [17, 30, 11, 42];
  return (
    <MockWindow title="carbona / emissions — workspace" className={compact ? "text-[11px]" : undefined}>
      <div className="px-3 py-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-semibold text-foreground">Emissions by source</span>
          <span className="font-mono text-[9.5px] text-muted-foreground">tCO₂e</span>
        </div>
        <table className="mt-2 w-full border-collapse">
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-sand-200/80">
                <td className="py-1.5 pr-2">
                  <ScopeTag scope={r.scope} />
                </td>
                <td className="py-1.5 text-[11px] text-muted-foreground">{r.src}</td>
                <td className="py-1.5 text-right font-mono text-[11px] font-medium tabular-nums text-foreground">
                  {r.val}
                </td>
                <td className="w-14 py-1.5 pl-2">
                  <span className="block h-1.5 rounded-full bg-sand-200">
                    <span
                      className="block h-1.5 rounded-full bg-forest-700"
                      style={{ width: `${bars[i]}%` }}
                    />
                  </span>
                </td>
              </tr>
            ))}
            <tr className="border-t border-sand-200">
              <td className="pt-2 text-[11px] font-semibold text-foreground" colSpan={2}>
                Total footprint
              </td>
              <td className="pt-2 text-right font-mono text-[12px] font-semibold tabular-nums text-forest-800">
                {total.toLocaleString()}
              </td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>
    </MockWindow>
  );
}

/* 02 — AI insight card */
export function InsightMock({ compact = false }: { compact?: boolean }) {
  return (
    <MockWindow title="carbona / ai — recommendations" className={compact ? "text-[11px]" : undefined}>
      <div className="px-3 py-3">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-[5px] bg-forest-800 px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider text-cream">
            AI
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">Insight · Energy</span>
        </div>
        <p className="mt-2 text-[12px] font-medium leading-snug text-foreground">
          Electricity accounts for 30% of your footprint — shifting to an off-peak
          production schedule could reduce Scope 2.
        </p>
        <div className="mt-3 rounded-lg border border-sand-200/80 bg-sand-100/50 px-2.5 py-2">
          <div className="flex items-center justify-between font-mono text-[9.5px] text-muted-foreground">
            <span>SCOPE 2 REDUCTION</span>
            <span className="font-medium text-forest-700">HIGH IMPACT</span>
          </div>
          <div className="mt-1.5 flex h-14 items-end gap-1">
            {[38, 64, 82, 55, 71, 46].map((h, i) => (
              <span
                key={i}
                className="w-full rounded-sm bg-forest-600"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </MockWindow>
  );
}

/* 03 — Egyptian compliance checklist */
export function ComplianceMock({ compact = false }: { compact?: boolean }) {
  const items = [
    { label: "Inventory boundary defined", state: "done" },
    { label: "Activity data documented", state: "done" },
    { label: "Emission factors cited", state: "done" },
    { label: "Report format — regulator", state: "review" },
  ] as const;
  return (
    <MockWindow title="carbona / compliance — egypt" className={compact ? "text-[11px]" : undefined}>
      <ul className="px-3 py-2.5">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2 border-b border-sand-200/70 py-2 last:border-b-0">
            <span
              className={cn(
                "flex size-4 items-center justify-center rounded-full",
                it.state === "done" ? "bg-forest-700 text-cream" : "border border-gold bg-gold/20 text-gold"
              )}
            >
              {it.state === "done" ? (
                <svg viewBox="0 0 8 8" className="size-2 fill-current" aria-hidden>
                  <path d="M3.1 5.7 1.4 4l.7-.7 1 1 2.8-2.8.7.7z" />
                </svg>
              ) : (
                <span className="size-1.5 rounded-full bg-current" />
              )}
            </span>
            <span className="flex-1 text-[11.5px] font-medium text-foreground">{it.label}</span>
            <span
              className={cn(
                "font-mono text-[9px] uppercase tracking-wider",
                it.state === "done" ? "text-forest-700" : "text-gold"
              )}
            >
              {it.state === "done" ? "READY" : "REVIEW"}
            </span>
          </li>
        ))}
      </ul>
    </MockWindow>
  );
}

/* 04 — Report document */
export function ReportMock({ compact = false }: { compact?: boolean }) {
  return (
    <MockWindow title="carbona / reports — export" className={compact ? "text-[11px]" : undefined}>
      <div className="px-3 py-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
              Annual disclosure
            </p>
            <p className="mt-1 text-[12.5px] font-semibold text-foreground">
              Corporate Emissions Report
            </p>
          </div>
          <span className="rounded-[5px] border border-forest-800/20 bg-secondary px-1.5 py-0.5 font-mono text-[9px] font-medium text-forest-800">
            PDF · AUDIT-READY
          </span>
        </div>
        <div className="mt-3 space-y-1.5">
          {["Executive summary", "Methodology & factors", "Results — Scope 1 · 2 · 3", "Reduction pathway"].map(
            (s, i) => (
              <div
                key={s}
                className="flex items-center justify-between rounded-[5px] border border-sand-200/70 px-2 py-1.5"
              >
                <span className="text-[11px] font-medium text-foreground/90">
                  <span className="mr-1.5 font-mono text-[9px] text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s}
                </span>
                <span className="size-1.5 rounded-full bg-forest-600" aria-hidden />
              </div>
            )
          )}
        </div>
      </div>
    </MockWindow>
  );
}

/* 05 — Data collection */
export function CollectMock() {
  const sources = [
    { icon: Zap, label: "Energy bills", meta: "12 months" },
    { icon: Fuel, label: "Fuel purchases", meta: "Fleet + gensets" },
    { icon: Truck, label: "Freight records", meta: "Inbound / outbound" },
  ];
  return (
    <MockWindow title="carbona / sources — guided setup">
      <div className="grid grid-cols-1 gap-1.5 px-3 py-3">
        {sources.map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-2.5 rounded-lg border border-sand-200/80 bg-sand-100/40 px-2.5 py-2"
          >
            <span
              className="flex size-7 items-center justify-center rounded-md bg-white text-forest-800 shadow-[0_1px_1px_rgba(22,36,27,0.06)]"
              aria-hidden
            >
              <s.icon className="size-3.5" />
            </span>
            <span className="flex-1">
              <span className="block text-[12px] font-semibold text-foreground">{s.label}</span>
              <span className="block text-[10.5px] text-muted-foreground">{s.meta}</span>
            </span>
            <span className="flex size-4 items-center justify-center rounded-full bg-forest-700 text-cream">
              <svg viewBox="0 0 8 8" className="size-2 fill-current" aria-hidden>
                <path d="M3.1 5.7 1.4 4l.7-.7 1 1 2.8-2.8.7.7z" />
              </svg>
            </span>
          </div>
        ))}
        <p className="pt-0.5 text-center font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
          Activity data in — footprint out
        </p>
      </div>
    </MockWindow>
  );
}

/* 06 — Full dashboard (compliance band) */
export function DashboardMock() {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];
  const values = [42, 48, 39, 55, 47, 61, 52, 44];
  const max = 70;
  return (
    <MockWindow title="carbona / dashboard — overview" className="w-full">
      <div className="grid grid-cols-1 gap-0 sm:grid-cols-[164px_1fr]">
        {/* Sidebar */}
        <div className="hidden flex-col gap-0.5 border-r border-sand-200/80 bg-sand-100/40 p-3 sm:flex">
          {[
            { label: "Overview", active: true },
            { label: "Emissions", active: false },
            { label: "Insights", active: false },
            { label: "Compliance", active: false },
            { label: "Reports", active: false },
          ].map((n) => (
            <span
              key={n.label}
              className={cn(
                "rounded-md px-2 py-1.5 text-[11.5px] font-medium",
                n.active
                  ? "bg-forest-800 text-cream"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {n.label}
            </span>
          ))}
          <div className="mt-auto rounded-lg border border-sand-200 bg-white p-2">
            <p className="font-mono text-[8.5px] uppercase tracking-wider text-muted-foreground">
              Reporting year
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-foreground">2025 · Q3 close</p>
          </div>
        </div>

        {/* Main */}
        <div className="p-3 sm:p-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              { k: "Scope 1", v: "1,842 t", d: "fuel" },
              { k: "Scope 2", v: "3,209 t", d: "electricity" },
              { k: "Scope 3", v: "5,617 t", d: "value chain" },
            ].map((kpi) => (
              <div key={kpi.k} className="rounded-lg border border-sand-200/80 px-2.5 py-2">
                <p className="font-mono text-[8.5px] uppercase tracking-wider text-muted-foreground">
                  {kpi.k}
                </p>
                <p className="mt-0.5 font-mono text-[13px] font-semibold tabular-nums text-foreground">
                  {kpi.v}
                </p>
                <p className="text-[9.5px] text-muted-foreground">{kpi.d}</p>
              </div>
            ))}
          </div>

          <div className="mt-3 rounded-lg border border-sand-200/80 p-3">
            <div className="flex items-center justify-between">
              <p className="text-[11.5px] font-semibold text-foreground">Monthly emissions</p>
              <p className="font-mono text-[9px] text-muted-foreground">tCO₂e / month</p>
            </div>
            <div className="mt-3 flex h-24 items-end gap-1.5">
              {months.map((m, i) => (
                <div key={m} className="flex h-full flex-1 flex-col justify-end gap-1">
                  <div
                    className={cn(
                      "w-full rounded-sm",
                      i === 5 ? "bg-gold" : "bg-forest-700/90"
                    )}
                    style={{ height: `${(values[i] / max) * 100}%` }}
                    title={`${m}: ${values[i]}`}
                  />
                  <span className="font-mono text-[8px] leading-none text-muted-foreground">{m}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MockWindow>
  );
}
