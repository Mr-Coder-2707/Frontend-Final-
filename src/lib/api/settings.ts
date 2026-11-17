import { get, post, patch } from "./client";
import type { SessionUser, UserPreferences } from "./types";

export const settingsApi = {
  updateProfile: (body: { name: string }) => patch<SessionUser>("/settings/profile", body),
  updatePreferences: (body: Partial<UserPreferences>) => patch<SessionUser>("/settings/preferences", body),
  company: () => get<SessionUser["company"]>("/settings/company"),
};

export const aiApi = {
  conversations: () => get<{ conversations: { id: string; title: string; updatedAt: string }[] }>("/ai/conversations"),
  conversation: (id: string) => get<{ conversation: { id: string; title: string; messages: { id: string; role: "user" | "assistant"; content: string; createdAt: string }[] } }>(
    `/ai/conversations/${id}`,
  ),
  chat: (body: { conversationId?: string; message: string }) =>
    post<{ conversationId: string; title: string; reply: string }>("/ai/chat", body),
};
