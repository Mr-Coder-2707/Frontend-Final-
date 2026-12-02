import test from "node:test";
import assert from "node:assert/strict";

process.env.NEXT_PUBLIC_SITE_URL = "https://carbona.example";
delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
delete process.env.VERCEL_URL;

const sitemap = (await import("../src/app/sitemap.ts")).default;
const robots = (await import("../src/app/robots.ts")).default;

test("sitemap contains only the existing public landing route", () => {
  assert.deepEqual(sitemap(), [{ url: "https://carbona.example", priority: 1 }]);
});

test("robots retains public crawl access and points to the generated sitemap", () => {
  assert.deepEqual(robots(), {
    rules: {
      userAgent: ["Googlebot", "Bingbot", "Twitterbot", "facebookexternalhit", "*"],
      allow: "/",
    },
    sitemap: "https://carbona.example/sitemap.xml",
  });
});
