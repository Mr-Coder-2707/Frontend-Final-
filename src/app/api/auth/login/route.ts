import { db } from "@/lib/db";
import { verifyPassword, signToken, SESSION_COOKIE, SESSION_MAX_AGE, SESSION_MAX_AGE_REMEMBER } from "@/lib/auth/crypto";
import { ensureSeeded } from "@/lib/seed";

export async function POST(req: Request) {
  await ensureSeeded();
  const body = (await req.json().catch(() => null)) as
    | { email?: string; password?: string; remember?: boolean }
    | null;
  if (!body?.email || !body?.password) {
    return Response.json({ error: "MISSING_FIELDS" }, { status: 400 });
  }

  const user = await db.user.findUnique({
    where: { email: body.email.toLowerCase().trim() },
    include: { company: true },
  });
  if (!user || !verifyPassword(body.password, user.passwordHash)) {
    return Response.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });
  }
  if (user.status === "INACTIVE") {
    return Response.json({ error: "ACCOUNT_INACTIVE" }, { status: 403 });
  }

  const maxAge = body.remember ? SESSION_MAX_AGE_REMEMBER : SESSION_MAX_AGE;
  const token = signToken({ sub: user.id, companyId: user.companyId, role: user.role }, maxAge);
  const store = await (await import("next/headers")).cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge,
    secure: process.env.NODE_ENV === "production",
  });

  return Response.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    status: user.status,
    preferences: safeParse(user.preferences),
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

function safeParse(json: string): Record<string, unknown> {
  try {
    return JSON.parse(json || "{}");
  } catch {
    return {};
  }
}
