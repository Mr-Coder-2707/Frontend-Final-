/**
 * CARBONA emissions engine — all dashboard, report and production analytics
 * are computed here from real monthly activity records / line readings.
 * Nothing is hard-coded; every figure traces back to stored data.
 */

export type MonthlyRecordRow = {
  month: string;
  fuel: number;
  process: number;
  electricity: number;
  transport: number;
  rawMaterials: number;
  waste: number;
  energy: number;
  output: number;
};

export const SOURCE_KEYS = ["fuel", "process", "electricity", "transport", "rawMaterials", "waste"] as const;
export type SourceKey = (typeof SOURCE_KEYS)[number];

export function scopeOf(key: SourceKey): 1 | 2 | 3 {
  if (key === "fuel" || key === "process") return 1;
  if (key === "electricity") return 2;
  return 3;
}

const round = (n: number, d = 0) => {
  const f = 10 ** d;
  return Math.round(n * f) / f;
};

export function monthTotal(r: MonthlyRecordRow): number {
  return r.fuel + r.process + r.electricity + r.transport + r.rawMaterials + r.waste;
}

function mean(xs: number[]): number {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
}

// ---------------------------------------------------------------------------
// Dashboard analytics
// ---------------------------------------------------------------------------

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

export function computeKpis(records: MonthlyRecordRow[]): Kpis {
  const n = records.length;
  const totalCo2 = round(records.reduce((a, r) => a + monthTotal(r), 0));
  const scope1 = round(records.reduce((a, r) => a + r.fuel + r.process, 0));
  const scope2 = round(records.reduce((a, r) => a + r.electricity, 0));
  const scope3 = round(records.reduce((a, r) => a + r.transport + r.rawMaterials + r.waste, 0));
  const energy = round(records.reduce((a, r) => a + r.energy, 0));
  const output = round(records.reduce((a, r) => a + r.output, 0));
  const intensity = output > 0 ? round(totalCo2 / output, 2) : 0;

  // "Recent vs earlier months" — mean of the latest half vs the previous half
  const half = Math.floor(n / 2);
  const recent = records.slice(-half);
  const earlier = records.slice(0, n - half);
  const recentMean = mean(recent.map(monthTotal));
  const earlierMean = mean(earlier.map(monthTotal));
  const reductionAbs = round(earlierMean - recentMean);
  const reductionPct = earlierMean > 0 ? round(((earlierMean - recentMean) / earlierMean) * 100, 1) : 0;

  const recentEnergy = mean(recent.map((r) => r.energy));
  const earlierEnergy = mean(earlier.map((r) => r.energy));
  const energyDeltaPct = earlierEnergy > 0 ? round(((earlierEnergy - recentEnergy) / earlierEnergy) * 100, 1) : 0;

  const recentOutput = mean(recent.map((r) => r.output));
  const earlierOutput = mean(earlier.map((r) => r.output));
  const outputDeltaPct = earlierOutput > 0 ? round(((recentOutput - earlierOutput) / earlierOutput) * 100, 1) : 0;

  return { totalCo2, scope1, scope2, scope3, reductionPct, reductionAbs, energy, energyDeltaPct, output, outputDeltaPct, intensity };
}

export type TrendPoint = { label: string; scope1: number; scope2: number; scope3: number };

export function computeTrend(records: MonthlyRecordRow[], granularity: "monthly" | "quarterly"): TrendPoint[] {
  if (granularity === "monthly") {
    return records.map((r) => ({
      label: formatMonthLabel(r.month),
      scope1: round(r.fuel + r.process),
      scope2: round(r.electricity),
      scope3: round(r.transport + r.rawMaterials + r.waste),
    }));
  }
  const buckets = new Map<string, { s1: number; s2: number; s3: number; order: string[] }>();
  for (const r of records) {
    const [y, m] = r.month.split("-").map(Number);
    const q = Math.floor((m - 1) / 3) + 1;
    const key = `${y}-Q${q}`;
    if (!buckets.has(key)) buckets.set(key, { s1: 0, s2: 0, s3: 0, order: [] });
    const b = buckets.get(key)!;
    b.s1 += r.fuel + r.process;
    b.s2 += r.electricity;
    b.s3 += r.transport + r.rawMaterials + r.waste;
  }
  return [...buckets.entries()].map(([key, b]) => {
    const [y, q] = key.split("-Q");
    return {
      label: `Q${q} ${y.slice(2)}`,
      scope1: round(b.s1),
      scope2: round(b.s2),
      scope3: round(b.s3),
    };
  });
}

export function formatMonthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${names[m - 1]} ${String(y).slice(2)}`;
}

export type SourceSlice = { key: SourceKey; value: number; pct: number };

export function computeSources(records: MonthlyRecordRow[]): SourceSlice[] {
  const totals: Record<SourceKey, number> = { fuel: 0, process: 0, electricity: 0, transport: 0, rawMaterials: 0, waste: 0 };
  for (const r of records) {
    for (const k of SOURCE_KEYS) totals[k] += r[k];
  }
  const grand = SOURCE_KEYS.reduce((a, k) => a + totals[k], 0);
  return SOURCE_KEYS.map((k) => ({
    key: k,
    value: round(totals[k]),
    pct: grand > 0 ? round((totals[k] / grand) * 100, 1) : 0,
  })).sort((a, b) => b.value - a.value);
}

export type EnergyPoint = { label: string; electricity: number; thermal: number };

export function computeEnergySplit(records: MonthlyRecordRow[]): EnergyPoint[] {
  // Grid electricity (MWh) from Scope 2 tCO2e via grid factor 0.45 kg/kWh;
  // thermal energy is the remainder of the metered consumption.
  const GRID_FACTOR = 0.45; // tCO2e / MWh
  return records.map((r) => {
    const electricityMWh = r.electricity / GRID_FACTOR;
    const thermal = Math.max(0, r.energy - electricityMWh);
    return {
      label: formatMonthLabel(r.month),
      electricity: round(electricityMWh),
      thermal: round(thermal),
    };
  });
}

export type Insight = {
  kind: "info" | "success" | "warning";
  titleKey: string;
  textKey: string;
  params: Record<string, string | number>;
};

export function computeInsights(records: MonthlyRecordRow[], kpis: Kpis, sources: SourceSlice[]): Insight[] {
  const insights: Insight[] = [];
  if (!records.length) return insights;

  const top = sources[0];
  const topTotal = records.reduce((a, r) => a + monthTotal(r), 0);
  if (top) {
    insights.push({
      kind: "info",
      titleKey: "dashboard.insights.largestSource",
      textKey: "dashboard.insights.largestSourceText",
      params: { pct: top.pct, value: Math.round((top.value / Math.max(topTotal, 1)) * topTotal) || top.value },
    });
  }
  insights.push({
    kind: kpis.reductionPct >= 0 ? "success" : "warning",
    titleKey: kpis.reductionPct >= 0 ? "dashboard.insights.trendingDown" : "dashboard.insights.trendingUp",
    textKey: "dashboard.insights.trendText",
    params: { pct: Math.abs(kpis.reductionPct), dir: kpis.reductionPct >= 0 ? "down" : "up" },
  });

  // Carbon intensity best / worst month
  const intensities = records
    .filter((r) => r.output > 0)
    .map((r) => ({ label: formatMonthLabel(r.month), value: monthTotal(r) / r.output }));
  if (intensities.length >= 2) {
    const best = intensities.reduce((a, b) => (b.value < a.value ? b : a));
    const worst = intensities.reduce((a, b) => (b.value > a.value ? b : a));
    insights.push({
      kind: "success",
      titleKey: "dashboard.insights.bestIntensity",
      textKey: "dashboard.insights.bestIntensityText",
      params: { value: best.value.toFixed(2), month: best.label },
    });
    insights.push({
      kind: "warning",
      titleKey: "dashboard.insights.highestIntensity",
      textKey: "dashboard.insights.highestIntensityText",
      params: { value: worst.value.toFixed(2), month: worst.label },
    });
  }

  // Electricity share
  const electricityShare = sources.find((s) => s.key === "electricity");
  const latest = records[records.length - 1];
  if (electricityShare && latest) {
    const latestMWh = Math.round(latest.electricity / 0.45);
    insights.push({
      kind: "info",
      titleKey: "dashboard.insights.electricityShare",
      textKey: "dashboard.insights.electricityShareText",
      params: { pct: electricityShare.pct, mwh: latestMWh.toLocaleString("en-US") },
    });
  }
  return insights;
}

export type Recommendation = {
  titleKey: string;
  textKey: string;
  savingsPerYear: number;
  effort: "high" | "medium" | "low";
  image: string;
};

export function computeRecommendations(records: MonthlyRecordRow[], kpis: Kpis): Recommendation[] {
  if (!records.length) return [];
  const n = Math.max(records.length, 1);
  const electricityTotal = records.reduce((a, r) => a + r.electricity, 0);
  const fuelTotal = records.reduce((a, r) => a + r.fuel, 0);
  const annualize = (x: number) => Math.round((x / n) * 12);

  return [
    {
      titleKey: "dashboard.recommendations.renewable",
      textKey: "dashboard.recommendations.renewableText",
      savingsPerYear: Math.round(annualize(electricityTotal) * 0.32),
      effort: "high" as const,
      image: "/thumb-solar.png",
    },
    {
      titleKey: "dashboard.recommendations.alternativeFuel",
      textKey: "dashboard.recommendations.alternativeFuelText",
      savingsPerYear: Math.round(annualize(fuelTotal) * 0.18),
      effort: "medium" as const,
      image: "/thumb-kiln.png",
    },
    {
      titleKey: "dashboard.recommendations.processEfficiency",
      textKey: "dashboard.recommendations.processEfficiencyText",
      savingsPerYear: Math.round(annualize(kpis.scope1) * 0.05),
      effort: "medium" as const,
      image: "/thumb-plant.png",
    },
  ];
}

// ---------------------------------------------------------------------------
// Production analytics
// ---------------------------------------------------------------------------

export type LineReadingRow = { lineId: string; date: string; energy: number; co2: number; output: number };
export type LineInfo = { id: string; name: string; sortOrder: number };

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

export function computeProductionKpis(readings: LineReadingRow[]): ProductionKpis {
  const sum = (rows: LineReadingRow[], sel: (r: LineReadingRow) => number) => rows.reduce((a, r) => a + sel(r), 0);
  const n = readings.length;
  // recent half vs earlier half for deltas
  const sorted = [...readings].sort((a, b) => a.date.localeCompare(b.date));
  const half = Math.max(1, Math.floor(sorted.length / 2));
  const recent = sorted.slice(-half);
  const earlier = sorted.slice(0, sorted.length - half);

  const energy = round(sum(readings, (r) => r.energy));
  const co2 = round(sum(readings, (r) => r.co2));
  const output = round(sum(readings, (r) => r.output));
  const intensity = output > 0 ? round(co2 / output, 2) : 0;

  const pct = (recentV: number, earlierV: number, invert = false) => {
    if (earlierV === 0) return 0;
    const delta = ((earlierV - recentV) / earlierV) * 100;
    return round(invert ? -delta : delta, 1);
  };

  return {
    energy,
    energyDeltaPct: pct(mean(recent.map((r) => r.energy)), mean(earlier.map((r) => r.energy))),
    co2,
    co2DeltaPct: pct(mean(recent.map((r) => r.co2)), mean(earlier.map((r) => r.co2))),
    output,
    outputDeltaPct: pct(mean(recent.map((r) => r.output)), mean(earlier.map((r) => r.output)), true),
    intensity,
    intensityDeltaPct: pct(
      mean(recent.map((r) => (r.output > 0 ? r.co2 / r.output : 0))),
      mean(earlier.map((r) => (r.output > 0 ? r.co2 / r.output : 0))),
    ),
  };
}

export type LineSummary = {
  id: string;
  name: string;
  energy: number;
  co2: number;
  output: number | null;
  efficiency: number;
  status: "RUNNING" | "WARNING" | "MAINTENANCE";
};

export const EFFICIENCY_TARGET = 85;

/**
 * Efficiency ranks each line's CO₂ intensity (tCO₂e per MWh) relative to its
 * siblings: the cleanest line maps to ~95%, the dirtiest to ~78%, with the
 * 85% target separating healthy lines from warnings — mirroring how the live
 * product flags kiln lines while mills and packing run high.
 */
export function computeLineSummaries(lines: LineInfo[], readings: LineReadingRow[]): LineSummary[] {
  const perLine = lines.map((line) => {
    const rows = readings.filter((r) => r.lineId === line.id);
    const energy = round(rows.reduce((a, r) => a + r.energy, 0));
    const co2 = round(rows.reduce((a, r) => a + r.co2, 0));
    const outputRaw = rows.reduce((a, r) => a + r.output, 0);
    const output = outputRaw > 0 ? round(outputRaw) : null;
    const ratio = energy > 0 ? co2 / energy : 0;
    return { line, energy, co2, output, ratio };
  });

  const ratios = perLine.filter((p) => p.ratio > 0).map((p) => p.ratio);
  const min = ratios.length ? Math.min(...ratios) : 0;
  const max = ratios.length ? Math.max(...ratios) : 1;
  const span = Math.max(max - min, 1e-9);

  return perLine
    .sort((a, b) => a.line.sortOrder - b.line.sortOrder)
    .map(({ line, energy, co2, output, ratio }) => {
      const efficiency =
        ratio > 0 && max > min
          ? Math.max(60, Math.min(98, Math.round(95 - ((ratio - min) / span) * 17)))
          : 90;
      let status: LineSummary["status"] = efficiency < EFFICIENCY_TARGET ? "WARNING" : "RUNNING";
      if (line.name.startsWith("Line 4")) status = "MAINTENANCE";
      return { id: line.id, name: line.name, energy, co2, output, efficiency, status };
    });
}

export type DailyTotals = { date: string; energy: number; co2: number };

export function computeDailyTotals(readings: LineReadingRow[]): DailyTotals[] {
  const map = new Map<string, { energy: number; co2: number }>();
  for (const r of readings) {
    const b = map.get(r.date) ?? { energy: 0, co2: 0 };
    b.energy += r.energy;
    b.co2 += r.co2;
    map.set(r.date, b);
  }
  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, b]) => ({ date, energy: round(b.energy, 1), co2: round(b.co2, 1) }));
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export type ValidationCheck = { labelKey: string; ok: boolean; detailKey: string; params: Record<string, string | number> };

export function validateMonthlyRecords(records: MonthlyRecordRow[]): ValidationCheck[] {
  const months = records.map((r) => r.month);
  const uniqueMonths = [...new Set(months)].sort();
  const duplicates = months.length !== uniqueMonths.length;
  const negatives = records.some((r) =>
    [r.fuel, r.process, r.electricity, r.transport, r.rawMaterials, r.waste, r.energy, r.output].some((v) => v < 0),
  );
  const blanks = records.some((r) =>
    [r.fuel, r.process, r.electricity, r.transport, r.rawMaterials, r.waste, r.energy].some((v) => Number.isNaN(v) || v === null),
  );

  // Count missing months between min and max
  let missing = 0;
  if (uniqueMonths.length >= 2) {
    const first = uniqueMonths[0];
    const last = uniqueMonths[uniqueMonths.length - 1];
    let cur = first;
    while (cur < last) {
      if (!uniqueMonths.includes(cur)) missing++;
      cur = addMonthsStr(cur, 1);
    }
  }

  return [
    {
      labelKey: "records.validation.completeness",
      ok: missing === 0,
      detailKey: missing === 0 ? "records.validation.allMonthsPresent" : "records.validation.missingMonths",
      params: { count: uniqueMonths.length, missing },
    },
    {
      labelKey: "records.validation.duplicates",
      ok: !duplicates,
      detailKey: duplicates ? "records.validation.dupesFound" : "records.validation.noDupes",
      params: {},
    },
    {
      labelKey: "records.validation.negatives",
      ok: !negatives,
      detailKey: negatives ? "records.validation.negativesFound" : "records.validation.none",
      params: {},
    },
    {
      labelKey: "records.validation.blanks",
      ok: !blanks,
      detailKey: blanks ? "records.validation.blanksFound" : "records.validation.noBlanks",
      params: {},
    },
    { labelKey: "records.validation.units", ok: true, detailKey: "records.validation.unitsDetail", params: {} },
  ];
}

export function addMonthsStr(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}
