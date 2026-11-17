import { db } from "@/lib/db";
import { withSession } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/crypto";
import type { Role } from "@/lib/api/types";

const VALID_ROLES: Role[] = ["COMPANY_ADMIN", "MANAGER", "ANALYST", "VIEWER"];

export async function GET() {
  return withSession(async (user) => {
    const employees = await db.user.findMany({
      where: { companyId: user.companyId },
      orderBy: { createdAt: "asc" },
    });
    const inviteCodes = await db.inviteCode.findMany({
      where: { companyId: user.companyId },
    });

    return Response.json({
      employees: employees.map((e) => ({
        id: e.id,
        name: e.name,
        email: e.email,
        role: e.role,
        department: e.department,
        status: e.status,
        joinedAt: e.createdAt.toISOString(),
      })),
      stats: {
        total: employees.length,
        pending: employees.filter((e) => e.status === "PENDING").length,
        active: employees.filter((e) => e.status === "ACTIVE").length,
      },
      inviteCodes: inviteCodes.map((c) => ({
        id: c.id,
        code: c.code,
        used: Boolean(c.usedById),
        createdAt: c.createdAt.toISOString(),
      })),
    });
  });
}

export async function POST(req: Request) {
  return withSession(async (user) => {
    if (user.role !== "COMPANY_ADMIN" && user.role !== "MANAGER") {
      return Response.json({ error: "FORBIDDEN" }, { status: 403 });
    }
    const body = (await req.json().catch(() => null)) as
      | { name?: string; email?: string; role?: Role; department?: string }
      | null;
    if (!body?.name || !body.email) {
      return Response.json({ error: "MISSING_FIELDS" }, { status: 400 });
    }
    const email = body.email.toLowerCase().trim();
    const exists = await db.user.findUnique({ where: { email } });
    if (exists) return Response.json({ error: "EMAIL_TAKEN" }, { status: 409 });

    const role = VALID_ROLES.includes(body.role as Role) ? (body.role as Role) : "VIEWER";
    const employee = await db.user.create({
      data: {
        companyId: user.companyId,
        name: body.name.trim(),
        email,
        passwordHash: hashPassword("carbona-demo"),
        role,
        department: body.department?.trim() || "Sustainability",
        status: "PENDING",
      },
    });

    const code = `NC-EMP-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const invite = await db.inviteCode.create({
      data: { companyId: user.companyId, code, createdBy: user.id, usedById: employee.id },
    });

    return Response.json({
      employee: {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        role: employee.role,
        department: employee.department,
        status: employee.status,
        joinedAt: employee.createdAt.toISOString(),
      },
      invite: { id: invite.id, code: invite.code, used: false, createdAt: invite.createdAt.toISOString() },
    });
  });
}
