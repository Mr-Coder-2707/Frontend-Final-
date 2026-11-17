import { db } from "@/lib/db";
import { signToken, SESSION_COOKIE, SESSION_MAX_AGE, verifyPassword } from "@/lib/auth/crypto";
import { ensureSeeded, DEMO_PASSWORD } from "@/lib/seed";

export async function POST(req: Request) {
  await ensureSeeded();
  const body = (await req.json().catch(() => null)) as { role?: "admin" | "analyst" } | null;
  const email =
    body?.role === "analyst" ? "sara.mohamed@nilecement.com" : "ahmed.hassan@nilecement.com";

  const user = await db.user.findUnique({ where: { email }, include: { company: true } });
  if (!user || !verifyPassword(DEMO_PASSWORD, user.passwordHash)) {
    return Response.json({ error: "DEMO_UNAVAILABLE" }, { status: 500 });
  }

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
      id: user.company.id,
      name: user.company.name,
      industry: user.company.industry,
      location: user.company.location,
      size: user.company.size,
      taxRegistration: user.company.taxRegistration,
      createdAt: user.company.createdAt.toISOString(),
    },
  });
}
