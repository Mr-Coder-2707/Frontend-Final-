import { createHash } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { hashPassword, signToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth/crypto";
import { consumeRateLimit } from "@/lib/server/rate-limit";

const schema = z.object({
  code: z.string().trim().min(4).max(64),
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "INVALID_REQUEST" }, { status: 400 });
  const body = parsed.data;
  if (body.password.length < 12) return Response.json({ error: "WEAK_PASSWORD" }, { status: 400 });
  const email = body.email.toLowerCase();
  const emailHash = createHash("sha256").update(email).digest("hex");
  if (!(await consumeRateLimit(`auth-register-employee:${emailHash}`, { limit: 5, windowMs: 60 * 60_000 }))) {
    return Response.json({ error: "RATE_LIMITED" }, { status: 429 });
  }

  const passwordHash = hashPassword(body.password);
  const result = await db.$transaction(async (tx) => {
    const invite = await tx.inviteCode.findUnique({ where: { code: body.code.toUpperCase() } });
    if (!invite || invite.usedAt) return { error: "INVALID_CODE" as const };

    const existing = await tx.user.findUnique({ where: { email } });
    let user;
    if (invite.usedById) {
      if (existing?.id !== invite.usedById || existing.status !== "PENDING") {
        return { error: "INVALID_CODE" as const };
      }
      user = await tx.user.update({
        where: { id: existing.id },
        data: { name: body.name, passwordHash },
      });
    } else {
      if (existing) return { error: "EMAIL_TAKEN" as const };
      user = await tx.user.create({
        data: {
          companyId: invite.companyId,
          name: body.name,
          email,
          passwordHash,
          role: "ANALYST",
          department: "Sustainability",
          status: "PENDING",
        },
      });
    }
    await tx.inviteCode.update({
      where: { id: invite.id },
      data: { usedById: user.id, usedAt: new Date() },
    });
    return { user };
  });
  if ("error" in result) {
    return Response.json({ error: result.error }, { status: result.error === "EMAIL_TAKEN" ? 409 : 400 });
  }
  const user = result.user;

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
