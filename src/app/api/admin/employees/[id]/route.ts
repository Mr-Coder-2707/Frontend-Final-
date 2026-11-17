import { db } from "@/lib/db";
import { withSession } from "@/lib/auth/session";
import type { Role } from "@/lib/api/types";

const VALID_ROLES: Role[] = ["COMPANY_ADMIN", "MANAGER", "ANALYST", "VIEWER"];
type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  return withSession(async (user) => {
    if (user.role !== "COMPANY_ADMIN" && user.role !== "MANAGER") {
      return Response.json({ error: "FORBIDDEN" }, { status: 403 });
    }
    const { id } = await params;
    const body = (await req.json().catch(() => null)) as
      | { name?: string; role?: Role; department?: string }
      | null;
    if (!body) return Response.json({ error: "MISSING_FIELDS" }, { status: 400 });

    const data: Record<string, string> = {};
    if (body.name) data.name = body.name.trim();
    if (body.department) data.department = body.department.trim();
    if (body.role && VALID_ROLES.includes(body.role)) data.role = body.role;

    const employee = await db.user.update({ where: { id }, data });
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
    });
  });
}

export async function DELETE(_req: Request, { params }: Params) {
  return withSession(async (user) => {
    if (user.role !== "COMPANY_ADMIN") {
      return Response.json({ error: "FORBIDDEN" }, { status: 403 });
    }
    const { id } = await params;
    if (id === user.id) return Response.json({ error: "CANNOT_DELETE_SELF" }, { status: 400 });
    await db.user.deleteMany({ where: { id, companyId: user.companyId } });
    return Response.json({ ok: true });
  });
}
