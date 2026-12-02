import test from "node:test";
import assert from "node:assert/strict";
import { GeminiServiceError, readGeminiConfig } from "../src/lib/server/gemini.ts";

test("Gemini config requires a server API key and model", () => {
  assert.throws(() => readGeminiConfig({}), (error) =>
    error instanceof GeminiServiceError && error.code === "AI_NOT_CONFIGURED");
});

test("Gemini config reads safe defaults and configured limits", () => {
  assert.deepEqual(readGeminiConfig({ GEMINI_API_KEY: "secret", GEMINI_MODEL: "gemini-test" }), {
    apiKey: "secret",
    model: "gemini-test",
    temperature: 0.2,
    maxOutputTokens: 1024,
  });
  assert.deepEqual(readGeminiConfig({ GEMINI_API_KEY: "secret" }).model, "gemini-2.5-flash");
  assert.throws(() => readGeminiConfig({
    GEMINI_API_KEY: "secret", GEMINI_MODEL: "gemini-test", GEMINI_TEMPERATURE: "3",
  }), (error) => error.code === "AI_NOT_CONFIGURED");
});
