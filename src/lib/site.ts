function configuredSiteUrl(): string | null {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const candidate = configuredUrl || (vercelDomain ? `https://${vercelDomain}` : "");
  if (!candidate) return null;

  const parsedUrl = new URL(candidate);
  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.");
  }
  return parsedUrl.origin;
}

export const SITE_URL = configuredSiteUrl();

export function absoluteSiteUrl(path: string): string | null {
  return SITE_URL ? new URL(path, SITE_URL).toString() : null;
}
