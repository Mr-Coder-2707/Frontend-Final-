import { normalizeApiBaseUrl, requestAt } from "../api/client.ts";
import type { AiMessage } from "../api/types.ts";

export const AI_API_BASE_URL = normalizeApiBaseUrl(process.env.NEXT_PUBLIC_AI_API_BASE_URL);

export type AiChatRequest = {
  conversationId?: string;
  message: string;
  attachments?: { name: string; mimeType: string; data: string }[];
};

export type AiChatResponse = {
  conversationId: string;
  title: string;
  reply: string;
};

type ConversationSummary = {
  id: string;
  title: string;
  updatedAt: string;
};

type ConversationDetail = {
  id: string;
  title: string;
  updatedAt: string;
  messages: (AiMessage & {
    status: string;
    model: string | null;
    errorCode: string | null;
  })[];
};

export const aiService = {
  conversations: () =>
    requestAt<{ conversations: ConversationSummary[] }>(
      AI_API_BASE_URL,
      "/conversations",
      { method: "GET" },
      "AI_SERVICE_NOT_CONNECTED",
    ),
  deleteAllConversations: () =>
    delFromAi<{ deletedCount: number }>("/conversations"),
  conversation: (id: string) =>
    requestAt<{ conversation: ConversationDetail }>(
      AI_API_BASE_URL,
      `/conversations/${encodeURIComponent(id)}`,
      { method: "GET" },
      "AI_SERVICE_NOT_CONNECTED",
    ),
  deleteConversation: (id: string) => delFromAi<void>(`/conversations/${encodeURIComponent(id)}`),
  chat: (body: AiChatRequest) =>
    requestAt<AiChatResponse>(
      AI_API_BASE_URL,
      "/chat",
      { method: "POST", body, timeoutMs: 120_000 },
      "AI_SERVICE_NOT_CONNECTED",
    ),
};

function delFromAi<T>(path: string) {
  return requestAt<T>(AI_API_BASE_URL, path, { method: "DELETE" }, "AI_SERVICE_NOT_CONNECTED");
}
