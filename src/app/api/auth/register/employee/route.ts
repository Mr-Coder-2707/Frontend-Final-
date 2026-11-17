import { db } from "@/lib/db";
import { hashPassword, signToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth/crypto";
import { ensureSeeded } from "@/lib/seed";

type Body = { code?: string; name?: string; email?: string; password?: string };

export async function POST(req: Request) {
  await ensureSeeded();
  const body = (await req.json().catch(() => null)) as Body | null;
  if (!body?.code || !body.name || !body.email || !body.password) {
    return Response.json({ error: "MISSING_FIELDS" }, { status: 400 });
  }
  if (body.password.length < 8) {
    return Response.json({ error: "WEAK_PASSWORD" }, { status: 400 });
  }

  const invite = await db.inviteCode.findUnique({ where: { code: body.code.trim().toUpperCase() } });
  if (!invite || invite.usedById) {
    return Response.json({ error: "INVALID_CODE" }, { status: 400 });
  }

  const email = body.email.toLowerCase().trim();
  const existingUser = await db.user.findUnique({ where: { email } });
  if (existingUser) return Response.json({ error: "EMAIL_TAKEN" }, { status: 409 });

  const user = await db.user.create({
    data: {
      companyId: invite.companyId,
      name: body.name.trim(),
      email,
      passwordHash: hashPassword(body.password),
      role: "ANALYST",
      department: "Sustainability",
      status: "PENDING",
    },
  });
  await db.inviteCode.update({ where: { id: invite.id }, data: { usedById: user.id, usedAt: new Date() } });

  // Pending users get a session but the UI shows an "awaiting approval" state.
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
    company: null,
  });
}
