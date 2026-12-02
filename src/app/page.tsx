import { AppRoot } from "@/components/app-root";
import { Providers } from "@/components/providers";
import { absoluteSiteUrl, SITE_URL } from "@/lib/site";

export default function Home() {
  const logoUrl = absoluteSiteUrl("/mascot.png");
  const siteDescription =
    "Calculate, analyze, and reduce your carbon footprint with AI-powered insights, built for Egyptian businesses and a more sustainable future.";
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "CARBONA",
        email: "Carbona.info@gmail.com",
        ...(SITE_URL ? { url: SITE_URL } : {}),
        ...(logoUrl ? { logo: logoUrl } : {}),
      },
      {
        "@type": "WebSite",
        name: "CARBONA",
        description: siteDescription,
        ...(SITE_URL ? { url: SITE_URL } : {}),
      },
    ],
  };

  return (
    <>
      <Providers>
        <AppRoot />
      </Providers>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
