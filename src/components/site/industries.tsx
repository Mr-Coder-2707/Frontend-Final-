import { ArrowRight } from "lucide-react";
import { INDUSTRIES } from "@/lib/content";
import { Reveal } from "./reveal";
import { Section, SectionHeading } from "./section";

export function Industries() {
  return (
    <Section id="industries">
      <SectionHeading
        eyebrow="Solutions by industry"
        title={
          <>
            Built for the sectors that <span className="text-forest-800">move Egypt</span>
          </>
        }
        lede="Every industry has a different footprint. Carbona adapts to the emission sources that matter in your operations."
      />

      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {INDUSTRIES.map((ind, i) => (
          <Reveal key={ind.name} delay={0.04 * i}>
            <article className="hairline-card group h-full p-5 sm:p-6">
              <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="display mt-2 text-xl font-semibold text-foreground">
                {ind.name}
              </h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                {ind.desc}
              </p>
            </article>
          </Reveal>
        ))}

        {/* Contact card — fills the grid and routes to early access */}
        <Reveal delay={0.2}>
          <a
            href="#cta"
            className="group flex h-full flex-col justify-between rounded-xl border border-forest-800 bg-forest-800 p-5 text-cream transition-colors hover:bg-forest-900 sm:p-6"
          >
            <div>
              <h3 className="display text-xl font-semibold">In another sector?</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-cream/75">
                If your operations produce emissions, Carbona can measure them. Tell
                us about your business.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-2 text-[14.5px] font-semibold text-cream">
              Get in touch
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        </Reveal>
      </div>
    </Section>
  );
}
