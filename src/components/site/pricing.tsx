import { Check, ArrowRight } from "lucide-react";
import { PRICING } from "@/lib/content";
import { Button } from "@/components/ui/button";
import { Reveal } from "./reveal";
import { Section, SectionHeading } from "./section";
import { cn } from "@/lib/utils";

export function Pricing() {
  return (
    <Section id="pricing" className="border-y border-border/70 bg-cream-deep/50">
      <SectionHeading
        eyebrow="Pricing"
        title={
          <>
            Start free. Scale when <span className="text-forest-800">you do.</span>
          </>
        }
        lede="Begin measuring at no cost, and move to a plan that matches the size of your operations when you are ready."
      />

      <div className="mt-14 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {PRICING.map((plan, i) => (
          <Reveal key={plan.name} delay={0.05 * i} className="h-full">
            <article
              className={cn(
                "flex h-full flex-col rounded-xl border p-6 sm:p-7",
                plan.featured
                  ? "border-forest-800 bg-forest-800 text-cream shadow-[0_16px_40px_-20px_rgba(11,78,36,0.55)]"
                  : "hairline-card"
              )}
            >
              <div className="flex items-center justify-between">
                <h3
                  className={cn(
                    "display text-xl font-semibold",
                    plan.featured && "text-cream"
                  )}
                >
                  {plan.name}
                </h3>
                {plan.featured ? (
                  <span className="rounded-full border border-gold/50 bg-gold/15 px-2.5 py-1 font-mono text-[9.5px] font-medium uppercase tracking-widest text-gold">
                    Recommended
                  </span>
                ) : null}
              </div>
              <p
                className={cn(
                  "mt-1.5 text-[14px] leading-relaxed",
                  plan.featured ? "text-cream/70" : "text-muted-foreground"
                )}
              >
                {plan.for}
              </p>

              <div className="mt-6">
                <span
                  className={cn(
                    "display font-semibold leading-tight",
                    plan.featured ? "text-cream" : "text-foreground",
                    plan.price.includes(" ") ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl"
                  )}
                >
                  {plan.price}
                </span>
                <span
                  className={cn(
                    "mt-1 block text-[13px]",
                    plan.featured ? "text-cream/60" : "text-muted-foreground"
                  )}
                >
                  {plan.note}
                </span>
              </div>

              <ul className="mt-6 flex flex-1 flex-col gap-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[14.5px]">
                    <Check
                      className={cn(
                        "mt-0.5 size-4 shrink-0",
                        plan.featured ? "text-cream/80" : "text-forest-700"
                      )}
                      aria-hidden
                    />
                    <span className={plan.featured ? "text-cream/90" : "text-foreground/90"}>
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              <Button
                className={cn(
                  "mt-8 h-11 w-full rounded-lg text-[15px] font-semibold",
                  plan.featured && "bg-cream text-forest-800 hover:bg-cream/90"
                )}
                variant={plan.featured ? "default" : "outline"}
                asChild
              >
                <a href="#cta">
                  {plan.cta}
                  <ArrowRight className="size-4" />
                </a>
              </Button>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
