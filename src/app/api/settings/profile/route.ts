import { db } from "@/lib/db";
import { withSession } from "@/lib/auth/session";

export async function PATCH(req: Request) {
  return withSession(async (user) => {
    const body = (await req.json().catch(() => null)) as { name?: string } | null;
    if (!body?.name?.trim()) return Response.json({ error: "MISSING_FIELDS" }, { status: 400 });

    const updated = await db.user.update({
      where: { id: user.id },
      data: { name: body.name.trim() },
      include: { company: true },
    });

    return Response.json({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      department: updated.department,
      status: updated.status,
      preferences: safeParse(updated.preferences),
      companyId: updated.companyId,
      company: {
        id: updated.company.id,
        name: updated.company.name,
        industry: updated.company.industry,
        location: updated.company.location,
        size: updated.company.size,
        taxRegistration: updated.company.taxRegistration,
        createdAt: updated.company.createdAt.toISOString(),
      },
    });
  });
}

function safeParse(json: string): Record<string, unknown> {
  try {
    return JSON.parse(json || "{}");
  } catch {
    return {};
  }
}
