"use client";

import { LandingFooter } from "./landing-footer";
import { LandingHero } from "./landing-hero";
import { LandingNavbar } from "./landing-navbar";
import { TaglineReveal } from "./tagline-reveal";
import {
  ContactSection,
  PricingSection,
  ProductSection,
  ResourcesSection,
  SolutionsSection,
} from "./landing-sections";

/**
 * CARBONA marketing landing page — assembled from its section components.
 * Sticky footer is guaranteed by the flex column shell.
 */
export function LandingPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <LandingNavbar />
      <main className="flex-1">
        <LandingHero />
        <ProductSection />
        <TaglineReveal />
        <SolutionsSection />
        <ResourcesSection />
        <PricingSection />
        <ContactSection />
      </main>
      <LandingFooter />
    </div>
  );
}
