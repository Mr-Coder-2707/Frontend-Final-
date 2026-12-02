import { GoogleGenAI, type Content } from "@google/genai";

export type GeminiErrorCode =
  | "AI_NOT_CONFIGURED"
  | "AI_RATE_LIMITED"
  | "AI_TIMEOUT"
  | "AI_INVALID_API_KEY"
  | "AI_MODEL_UNAVAILABLE"
  | "AI_QUOTA_EXCEEDED"
  | "AI_UNAVAILABLE";

export class GeminiServiceError extends Error {
  readonly code: GeminiErrorCode;
  readonly providerStatus?: number;

  constructor(code: GeminiErrorCode, providerStatus?: number) {
    super(code);
    this.code = code;
    this.providerStatus = providerStatus;
    this.name = "GeminiServiceError";
  }
}

export type ChatTurn = { role: "user" | "assistant"; content: string };
export type ChatAttachment = { name: string; mimeType: string; data: string };

export type GeminiConfig = {
  apiKey: string;
  model: string;
  temperature: number;
  maxOutputTokens: number;
};

export function readGeminiConfig(env = process.env): GeminiConfig {
  const apiKey = env.GEMINI_API_KEY?.trim();
  const model = env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const temperature = Number(env.GEMINI_TEMPERATURE ?? "0.2");
  const maxOutputTokens = Number(env.GEMINI_MAX_OUTPUT_TOKENS ?? "1024");

  if (!apiKey || !model) throw new GeminiServiceError("AI_NOT_CONFIGURED");
  if (!Number.isFinite(temperature) || temperature < 0 || temperature > 2) {
    throw new GeminiServiceError("AI_NOT_CONFIGURED");
  }
  if (!Number.isInteger(maxOutputTokens) || maxOutputTokens < 1 || maxOutputTokens > 8192) {
    throw new GeminiServiceError("AI_NOT_CONFIGURED");
  }

  return { apiKey, model, temperature, maxOutputTokens };
}

export async function generateGeminiReply(args: {
  history: ChatTurn[];
  context: string;
  attachments?: ChatAttachment[];
  signal?: AbortSignal;
}): Promise<{ text: string; model: string }> {
  const config = readGeminiConfig();
  const client = new GoogleGenAI({ apiKey: config.apiKey, httpOptions: { timeout: 30_000 } });
  const contents: Content[] = args.history.map((turn, index) => ({
    role: turn.role === "assistant" ? "model" : "user",
    parts: [
      { text: turn.content },
      ...(index === args.history.length - 1
        ? (args.attachments ?? []).map((attachment) => ({
            inlineData: { mimeType: attachment.mimeType, data: attachment.data },
          }))
        : []),
    ],
  }));

  try {
    const response = await client.models.generateContent({
      model: config.model,
      contents,
      config: {
        temperature: config.temperature,
        maxOutputTokens: config.maxOutputTokens,
        systemInstruction: [
          "You are CARBONA's carbon accounting assistant.",
          "Use the authorized company data context below only for company-specific facts.",
          "Never invent or infer company measurements, records, or regulatory obligations.",
          "If the context does not contain the requested information, say so clearly.",
          "You may use concise Markdown in your answer.",
          `Authorized company data context:\n${args.context}`,
        ].join("\n\n"),
      },
    });
    const text = response.text?.trim();
    if (!text) throw new GeminiServiceError("AI_UNAVAILABLE");
    return { text, model: config.model };
  } catch (error) {
    if (error instanceof GeminiServiceError) throw error;
    const apiError = error as {
      message?: unknown;
      status?: unknown;
      statusCode?: unknown;
      code?: unknown;
      response?: { status?: unknown };
    };
    const message = typeof apiError?.message === "string" ? apiError.message.toLowerCase() : "";
    const statusCandidates = [
      apiError.status,
      apiError.statusCode,
      apiError.code,
      apiError.response?.status,
    ];
    const status = statusCandidates.find((value): value is number => typeof value === "number");
    if (message.includes("timeout") || message.includes("timed out")) {
      throw new GeminiServiceError("AI_TIMEOUT");
    }
    if (status === 401 || status === 403 || /api.?key.{0,30}(invalid|not valid|expired)|invalid.{0,30}api.?key/.test(message)) {
      throw new GeminiServiceError("AI_INVALID_API_KEY", status);
    }
    if (status === 404 || /model.{0,30}(not found|not available|unsupported)|unknown model/.test(message)) {
      throw new GeminiServiceError("AI_MODEL_UNAVAILABLE", status);
    }
    if (status === 429 || /quota|resource exhausted|rate limit/.test(message)) {
      throw new GeminiServiceError("AI_QUOTA_EXCEEDED", status);
    }
    throw new GeminiServiceError("AI_UNAVAILABLE");
  }
}
