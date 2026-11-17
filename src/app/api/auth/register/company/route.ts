import { db } from "@/lib/db";
import { hashPassword, signToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth/crypto";
import { ensureSeeded, attachSampleDataset, DEMO_COMPANY } from "@/lib/seed";

type Body = {
  company?: { name?: string; industry?: string; taxRegistration?: string; location?: string; size?: string };
  admin?: { name?: string; email?: string; password?: string };
};

export async function POST(req: Request) {
  await ensureSeeded();
  const body = (await req.json().catch(() => null)) as Body | null;
  const c = body?.company;
  const a = body?.admin;
  if (!c?.name || !c.industry || !c.location || !c.size || !a?.name || !a.email || !a.password) {
    return Response.json({ error: "MISSING_FIELDS" }, { status: 400 });
  }
  if (a.password.length < 8) {
    return Response.json({ error: "WEAK_PASSWORD" }, { status: 400 });
  }

  const email = a.email.toLowerCase().trim();
  const existingUser = await db.user.findUnique({ where: { email } });
  if (existingUser) return Response.json({ error: "EMAIL_TAKEN" }, { status: 409 });

  const existingCompany = await db.company.findUnique({ where: { name: c.name.trim() } });
  if (existingCompany || c.name.trim() === DEMO_COMPANY.name) {
    return Response.json({ error: "COMPANY_TAKEN" }, { status: 409 });
  }

  const company = await db.company.create({
    data: {
      name: c.name.trim(),
      industry: c.industry,
      location: c.location,
      size: c.size,
      taxRegistration: c.taxRegistration?.trim() || "",
    },
  });

  const user = await db.user.create({
    data: {
      companyId: company.id,
      name: a.name.trim(),
      email,
      passwordHash: hashPassword(a.password),
      role: "COMPANY_ADMIN",
      department: "Administration",
      status: "ACTIVE",
    },
  });

  // Workspace ships with a clearly-labeled sample dataset (matching the
  // live product) so dashboards are explorable from minute one.
  await attachSampleDataset(company.id);

  const token = signToken({ sub: user.id, companyId: user.companyId, role: user.role }, SESSION_MAX_AGE);
  const store = await (await import("next/headers")).cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  });

  return Response.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    status: user.status,
    preferences: {},
    companyId: user.companyId,
    company: {
      id: company.id,
      name: company.name,
      industry: company.industry,
      location: company.location,
      size: company.size,
      taxRegistration: company.taxRegistration,
      createdAt: company.createdAt.toISOString(),
    },
  });
}
