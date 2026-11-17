import { db } from "@/lib/db";
import { withSession } from "@/lib/auth/session";

export async function GET() {
  return withSession(async (user) => {
    const conversations = await db.conversation.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      take: 50,
    });
    return Response.json({
      conversations: conversations.map((c) => ({
        id: c.id,
        title: c.title,
        updatedAt: c.updatedAt.toISOString(),
      })),
    });
  });
}

export async function POST() {
  return withSession(async (user) => {
    const created = await db.conversation.create({
      data: { userId: user.id, title: "New conversation" },
    });
    return Response.json({ conversationId: created.id, title: created.title });
  });
}
