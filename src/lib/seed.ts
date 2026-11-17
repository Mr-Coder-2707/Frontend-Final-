import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth/crypto";

/**
 * Deterministic sample dataset — mirrors the CARBONA demo build.
 * The UI clearly labels this as the sample monthly dataset, exactly like the
 * live product does. Users replace it by uploading their own records.
 */

// Mulberry32 — tiny deterministic PRNG so seeds are reproducible.
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const DEMO_PASSWORD = "carbona-demo";

export const DEMO_COMPANY = {
  name: "Nile Cement Co.",
  industry: "Cement & Building Materials",
  location: "Cairo, Egypt",
  size: "201-500 employees",
  taxRegistration: "123-456-789",
};

export const DEMO_ADMIN = {
  name: "Ahmed Hassan",
  email: "ahmed.hassan@nilecement.com",
  role: "COMPANY_ADMIN",
  department: "Environmental Affairs",
};

export const DEMO_ANALYST = {
  name: "Sara Mohamed",
  email: "sara.mohamed@nilecement.com",
  role: "ANALYST",
  department: "Data Analytics",
};

// First six months transcribed verbatim from the live sample dataset.
type MonthRow = {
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

const CAPTURED: MonthRow[] = [
  { month: "2024-01", fuel: 1558, process: 1869, electricity: 1280, transport: 315, rawMaterials: 189, waste: 97, energy: 9076, output: 6794 },
  { month: "2024-02", fuel: 1629, process: 1972, electricity: 1255, transport: 322, rawMaterials: 193, waste: 95, energy: 9305, output: 7196 },
  { month: "2024-03", fuel: 1586, process: 1936, electricity: 1362, transport: 319, rawMaterials: 188, waste: 97, energy: 9371, output: 7092 },
  { month: "2024-04", fuel: 1636, process: 2014, electricity: 1458, transport: 312, rawMaterials: 191, waste: 93, energy: 9784, output: 7408 },
  { month: "2024-05", fuel: 1619, process: 2010, electricity: 1485, transport: 310, rawMaterials: 191, waste: 95, energy: 9776, output: 7424 },
  { month: "2024-06", fuel: 1545, process: 1936, electricity: 1531, transport: 313, rawMaterials: 187, waste: 94, energy: 9582, output: 7722 },
];

function addMonths(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/**
 * Builds 24 months (Jan 2024 – Dec 2025). The captured months are used as-is;
 * later months follow the same seasonal shape with a mild downward emissions
 * trend, scaled so the 24-month totals match the reference dataset magnitude
 * (~125.6k tCO2e, ~208.7k MWh, ~171.3k tonnes).
 */
export function buildSampleMonths(): MonthRow[] {
  const rnd = mulberry32(20260214);
  const rows: MonthRow[] = [...CAPTURED];
  for (let i = 6; i < 24; i++) {
    const t = i / 23; // 0..1 progress
    const season = Math.sin(((i % 12) / 12) * Math.PI * 2);
    const decline = 1 - 0.009 * i;
    const jitter = () => 0.97 + rnd() * 0.06;
    const fuel = 1500 * decline * jitter();
    const process = 1900 * decline * (1 + season * 0.02) * jitter();
    const electricity = 1480 * (1 - 0.004 * i) * jitter();
    const transport = 305 * decline * jitter();
    const rawMaterials = 186 * decline * jitter();
    const waste = 93 * decline * jitter();
    const energy = 9150 * (1 - 0.0045 * i) * jitter();
    const output = 7350 * (1 - 0.0012 * i) * (1 + season * 0.015) * jitter();
    rows.push({
      month: addMonths("2024-01", i),
      fuel: Math.round(fuel),
      process: Math.round(process),
      electricity: Math.round(electricity),
      transport: Math.round(transport),
      rawMaterials: Math.round(rawMaterials),
      waste: Math.round(waste),
      energy: Math.round(energy),
      output: Math.round(output),
    });
  }

  // Scale the generated tail so grand totals land near the reference dataset.
  // The numerator uses only the captured head, so the tail is scaled to fill
  // exactly the remaining gap (the previous version double-counted the tail).
  const sum = (sel: (r: MonthRow) => number) => rows.reduce((a, r) => a + sel(r), 0);
  const headCo2 = rows
    .slice(0, 6)
    .reduce((a, r) => a + r.fuel + r.process + r.electricity + r.transport + r.rawMaterials + r.waste, 0);
  const headEnergy = rows.slice(0, 6).reduce((a, r) => a + r.energy, 0);
  const headOutput = rows.slice(0, 6).reduce((a, r) => a + r.output, 0);
  const targets = { co2: 125663, energy: 208686, output: 171275 };
  const tail = rows.slice(6);
  const tailCo2 = tail.reduce((a, r) => a + r.fuel + r.process + r.electricity + r.transport + r.rawMaterials + r.waste, 0);
  const tailEnergy = tail.reduce((a, r) => a + r.energy, 0);
  const tailOutput = tail.reduce((a, r) => a + r.output, 0);
  const kCo2 = (targets.co2 - headCo2) / tailCo2;
  const kEnergy = (targets.energy - headEnergy) / tailEnergy;
  const kOutput = (targets.output - headOutput) / tailOutput;
  for (const r of tail) {
    r.fuel = Math.round(r.fuel * kCo2);
    r.process = Math.round(r.process * kCo2);
    r.electricity = Math.round(r.electricity * kCo2);
    r.transport = Math.round(r.transport * kCo2);
    r.rawMaterials = Math.round(r.rawMaterials * kCo2);
    r.waste = Math.round(r.waste * kCo2);
    r.energy = Math.round(r.energy * kEnergy);
    r.output = Math.round(r.output * kOutput);
  }
  return rows;
}

export const SAMPLE_LINES = [
  { name: "Line 1 – Kiln & Clinker", energy: 2351, co2: 2003, output: 1714, efficiency: 81 },
  { name: "Line 2 – Raw Mill", energy: 1101, co2: 268, output: 1593, efficiency: 91 },
  { name: "Line 3 – Cement Mill A", energy: 1231, co2: 424, output: 1310, efficiency: 89 },
  { name: "Line 4 – Cement Mill B", energy: 940, co2: 340, output: 1152, efficiency: 88 },
  { name: "Line 5 – Packing & Dispatch", energy: 413, co2: 116, output: 789, efficiency: 94 },
  { name: "Utilities & Power", energy: 826, co2: 697, output: 0, efficiency: 84 },
];

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

/** 90 days of daily line readings; the last 30 days reproduce the reference figures. */
function buildLineReadings() {
  const rnd = mulberry32(90210);
  const byLine = SAMPLE_LINES.map((l) => {
    const e30 = l.energy / 30;
    const c30 = l.co2 / 30;
    const o30 = l.output / 30;
    return { ...l, e30, c30, o30 };
  });
  const readings: { lineName: string; date: string; energy: number; co2: number; output: number }[] = [];
  for (let d = 89; d >= 0; d--) {
    const date = isoDaysAgo(d);
    const load = d < 30 ? 1 : 1 + (rnd() - 0.5) * 0.16; // older days vary more
    for (const l of byLine) {
      const jitter = 0.94 + rnd() * 0.12;
      readings.push({
        lineName: l.name,
        date,
        energy: +(l.e30 * load * jitter).toFixed(2),
        co2: +(l.c30 * load * jitter).toFixed(2),
        output: +(l.o30 * load * jitter).toFixed(2),
      });
    }
  }
  return readings;
}

export function lineStatus(efficiency: number, name: string): string {
  if (name.startsWith("Line 4")) return "MAINTENANCE";
  if (efficiency < 85) return "WARNING";
  return "RUNNING";
}

/**
 * Creates the demo tenant with employees, sample dataset, production lines,
 * reports, uploads, notifications and activity log. Idempotent.
 */
export async function ensureSeeded() {
  const existing = await db.company.findUnique({ where: { name: DEMO_COMPANY.name } });
  if (existing) return existing;

  const company = await db.company.create({ data: DEMO_COMPANY });

  const passwordHash = hashPassword(DEMO_PASSWORD);
  const ahmed = await db.user.create({
    data: { ...DEMO_ADMIN, companyId: company.id, passwordHash, status: "ACTIVE" },
  });
  const sara = await db.user.create({
    data: { ...DEMO_ANALYST, companyId: company.id, passwordHash, status: "ACTIVE" },
  });

  const others = [
    { name: "Omar Khaled", email: "omar.khaled@nilecement.com", role: "MANAGER", department: "Production Engineering", status: "ACTIVE", joinedDaysAgo: 275 },
    { name: "Layla Ibrahim", email: "layla.ibrahim@nilecement.com", role: "ANALYST", department: "Sustainability", status: "ACTIVE", joinedDaysAgo: 185 },
    { name: "Youssef Mansour", email: "youssef.mansour@nilecement.com", role: "ANALYST", department: "Environmental Affairs", status: "ACTIVE", joinedDaysAgo: 130 },
    { name: "Nour El-Din Ali", email: "nour.aldin@nilecement.com", role: "VIEWER", department: "Finance", status: "ACTIVE", joinedDaysAgo: 110 },
    { name: "Mona Adel", email: "mona.adel@nilecement.com", role: "VIEWER", department: "Procurement", status: "ACTIVE", joinedDaysAgo: 88 },
    { name: "Karim Fouad", email: "karim.fouad@nilecement.com", role: "MANAGER", department: "Utilities", status: "ACTIVE", joinedDaysAgo: 61 },
    { name: "Hana Mostafa", email: "hana.mostafa@nilecement.com", role: "ANALYST", department: "Quality Control", status: "ACTIVE", joinedDaysAgo: 40 },
    { name: "Tarek Samir", email: "tarek.samir@nilecement.com", role: "VIEWER", department: "Logistics", status: "ACTIVE", joinedDaysAgo: 22 },
    { name: "Dina Wahid", email: "dina.wahid@nilecement.com", role: "ANALYST", department: "Sustainability", status: "PENDING", joinedDaysAgo: 1 },
    { name: "Mostafa Ezz", email: "mostafa.ezz@nilecement.com", role: "VIEWER", department: "Production Engineering", status: "PENDING", joinedDaysAgo: 2 },
    { name: "Rana Yasser", email: "rana.yasser@nilecement.com", role: "ANALYST", department: "Data Analytics", status: "PENDING", joinedDaysAgo: 3 },
    { name: "Amr Selim", email: "amr.selim@nilecement.com", role: "VIEWER", department: "Sales", status: "INACTIVE", joinedDaysAgo: 320 },
  ];
  for (const u of others) {
    const joined = new Date();
    joined.setDate(joined.getDate() - u.joinedDaysAgo);
    await db.user.create({
      data: {
        companyId: company.id,
        name: u.name,
        email: u.email,
        passwordHash,
        role: u.role,
        department: u.department,
        status: u.status,
        createdAt: joined,
      },
    });
  }

  // Sample monthly dataset
  await db.monthlyRecord.createMany({
    data: buildSampleMonths().map((r) => ({ ...r, companyId: company.id })),
  });

  // Production lines + 90 days of readings
  const lines = await Promise.all(
    SAMPLE_LINES.map((l, i) =>
      db.productionLine.create({
        data: { companyId: company.id, name: l.name, sortOrder: i },
      }),
    ),
  );
  const readings = buildLineReadings();
  await db.lineReading.createMany({
    data: readings.map((r) => ({
      lineId: lines.find((l) => l.name === r.lineName)!.id,
      date: r.date,
      energy: r.energy,
      co2: r.co2,
      output: r.output,
    })),
  });

  // Invite codes for the pending employees
  await db.inviteCode.createMany({
    data: [
      { companyId: company.id, code: "NC-EMP-2026-A1", createdBy: ahmed.id },
      { companyId: company.id, code: "NC-EMP-2026-B2", createdBy: ahmed.id },
    ],
  });

  // Reports
  await db.report.createMany({
    data: [
      {
        companyId: company.id,
        createdById: ahmed.id,
        type: "footprint",
        periodStart: "2025-01",
        periodEnd: "2025-12",
        scopes: "1,2,3",
        title: "Carbon Footprint Report – Jan–Dec 2025",
        content: "{}",
        createdAt: new Date(Date.now() - 2 * 864e5),
      },
      {
        companyId: company.id,
        createdById: sara.id,
        type: "energy",
        periodStart: "2025-07",
        periodEnd: "2025-12",
        scopes: "1,2",
        title: "Energy Consumption Report – H2 2025",
        content: "{}",
        createdAt: new Date(Date.now() - 35 * 864e5),
      },
      {
        companyId: company.id,
        createdById: ahmed.id,
        type: "footprint",
        periodStart: "2024-01",
        periodEnd: "2024-12",
        scopes: "1,2,3",
        title: "Carbon Footprint Report – Jan–Dec 2024",
        content: "{}",
        createdAt: new Date(Date.now() - 340 * 864e5),
      },
    ],
  });

  // Uploads
  await db.uploadFile.createMany({
    data: [
      { companyId: company.id, userId: sara.id, filename: "electricity-readings-2025.csv", fileType: "csv", sizeKb: 14, status: "processed", rowsAdded: 24, findings: "[]", createdAt: new Date(Date.now() - 6 * 864e5) },
      { companyId: company.id, userId: ahmed.id, filename: "fuel-consumption-monthly.json", fileType: "json", sizeKb: 8, status: "processed", rowsAdded: 24, findings: "[]", createdAt: new Date(Date.now() - 13 * 864e5) },
      { companyId: company.id, userId: sara.id, filename: "production-output-nov.xlsx", fileType: "xlsx", sizeKb: 22, status: "processed", rowsAdded: 30, findings: "[]", createdAt: new Date(Date.now() - 21 * 864e5) },
    ],
  });

  // Notifications (first two unread)
  await db.notification.createMany({
    data: [
      { companyId: company.id, title: "3 employees awaiting approval", body: "Review pending join requests in Company Admin.", read: false, createdAt: new Date(Date.now() - 1 * 36e5) },
      { companyId: company.id, title: "Kiln efficiency below target", body: "Line 1 – Kiln & Clinker efficiency dropped under 85%.", read: false, createdAt: new Date(Date.now() - 7 * 36e5) },
      { companyId: company.id, title: "Annual report ready", body: "Carbon Footprint Report 2025 was generated.", read: true, createdAt: new Date(Date.now() - 2 * 864e5) },
      { companyId: company.id, title: "Welcome to CARBONA", body: "Upload your first dataset in Records & Data.", read: true, createdAt: new Date(Date.now() - 9 * 864e5) },
    ],
  });

  // Activity log (matches the live "Recent Activity" feed)
  await db.activityLog.createMany({
    data: [
      { companyId: company.id, activity: "Data validation", details: "Monthly electricity readings checked (24 months)", status: "Completed", createdAt: new Date(Date.now() - 5 * 36e5) },
      { companyId: company.id, activity: "Emissions calculated", details: "Scope 1, 2 and 3 totals recomputed", status: "Completed", createdAt: new Date(Date.now() - 8 * 36e5) },
      { companyId: company.id, activity: "Production data synced", details: "Daily output for 6 production lines", status: "Completed", createdAt: new Date(Date.now() - 30 * 36e5) },
      { companyId: company.id, activity: "Report generated", details: "Carbon Footprint Report – Jan–Dec 2025", status: "Completed", createdAt: new Date(Date.now() - 2 * 864e5) },
      { companyId: company.id, activity: "Efficiency alert", details: "Line 1 – Kiln & Clinker below 85% efficiency", status: "Alert", createdAt: new Date(Date.now() - 3 * 864e5) },
    ],
  });

  return company;
}

/** Attaches the sample dataset to a freshly registered company (clearly labeled in the UI). */
export async function attachSampleDataset(companyId: string) {
  await db.monthlyRecord.createMany({
    data: buildSampleMonths().map((r) => ({ ...r, companyId })),
  });
  const lines = await Promise.all(
    SAMPLE_LINES.map((l, i) =>
      db.productionLine.create({ data: { companyId, name: l.name, sortOrder: i } }),
    ),
  );
  await db.lineReading.createMany({
    data: buildLineReadings().map((r) => ({
      lineId: lines.find((l) => l.name === r.lineName)!.id,
      date: r.date,
      energy: r.energy,
      co2: r.co2,
      output: r.output,
    })),
  });
  await db.notification.create({
    data: {
      companyId,
      title: "Welcome to CARBONA",
      body: "Sample data is loaded so you can explore the platform. Upload your own records in Records & Data to replace it.",
      read: false,
    },
  });
}
