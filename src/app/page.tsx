import { Navbar } from "@/components/site/navbar";
import { Hero } from "@/components/site/hero";
import { SectorStrip } from "@/components/site/sector-strip";
import { HowItWorks } from "@/components/site/how-it-works";
import { Platform } from "@/components/site/platform";
import { Compliance } from "@/components/site/compliance";
import { Industries } from "@/components/site/industries";
import { Pricing } from "@/components/site/pricing";
import { Faq } from "@/components/site/faq";
import { Cta } from "@/components/site/cta";
import { Footer } from "@/components/site/footer";

export default function Home() {
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <SectorStrip />
        <HowItWorks />
        <Platform />
        <Compliance />
        <Industries />
        <Pricing />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
