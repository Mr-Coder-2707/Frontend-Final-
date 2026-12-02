import { db } from "@/lib/db";
import { withSession } from "@/lib/auth/session";

export async function GET() {
  return withSession(async (user) => {
    const company = await db.company.findUnique({ where: { id: user.companyId } });
    if (!company) return Response.json({ error: "NOT_FOUND" }, { status: 404 });
    return Response.json({
      id: company.id,
      name: company.name,
      industry: company.industry,
      location: company.location,
      size: company.size,
      taxRegistration: company.taxRegistration,
      createdAt: company.createdAt.toISOString(),
    });
  });
}
