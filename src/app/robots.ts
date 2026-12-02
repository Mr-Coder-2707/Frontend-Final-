import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/site.ts";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: ["Googlebot", "Bingbot", "Twitterbot", "facebookexternalhit", "*"],
      allow: "/",
    },
    ...(SITE_URL ? { sitemap: new URL("/sitemap.xml", SITE_URL).toString() } : {}),
  };
}
