import test from "node:test";
import assert from "node:assert/strict";

process.env.NEXT_PUBLIC_SITE_URL = "";
process.env.VERCEL_PROJECT_PRODUCTION_URL = "carbona.example";
process.env.VERCEL_URL = "frontend-preview.vercel.app";

const { SITE_URL } = await import("../src/lib/site.ts");

test("uses the production Vercel domain instead of the preview deployment URL", () => {
  assert.equal(SITE_URL, "https://carbona.example");
});
