import { db } from "@/lib/db";
import { withSession } from "@/lib/auth/session";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  return withSession(async (user) => {
    if (user.role !== "COMPANY_ADMIN" && user.role !== "MANAGER") {
      return Response.json({ error: "FORBIDDEN" }, { status: 403 });
    }
    const { id } = await params;
    const body = (await req.json().catch(() => null)) as { status?: string } | null;
    const status = body?.status;
    if (!status || !["ACTIVE", "PENDING", "INACTIVE"].includes(status)) {
      return Response.json({ error: "INVALID_STATUS" }, { status: 400 });
    }

    const employee = await db.user.update({ where: { id }, data: { status } });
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
