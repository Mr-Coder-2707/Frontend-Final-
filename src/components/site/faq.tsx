import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FAQ } from "@/lib/content";
import { Reveal } from "./reveal";
import { Section } from "./section";

export function Faq() {
  return (
    <Section id="faq">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <Reveal>
          <div className="lg:sticky lg:top-28">
            <span className="eyebrow">
              FAQ · <span className="tabular-nums">{String(FAQ.length).padStart(2, "0")}</span>
            </span>
            <h2 className="display mt-4 text-3xl font-semibold leading-[1.12] text-foreground sm:text-4xl lg:text-[2.75rem]">
              Questions,{" "}
              <span className="text-forest-800">answered.</span>
            </h2>
            <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-muted-foreground">
              The essentials on carbon accounting, scopes and how Carbona works for
              Egyptian businesses.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <Accordion type="single" collapsible className="w-full">
            {FAQ.map((item, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="border-border/80">
                <AccordionTrigger className="py-5 text-left text-[16px] font-semibold text-foreground hover:no-underline hover:text-forest-800 [&>svg]:text-muted-foreground">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-[15px] leading-relaxed text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </Section>
  );
}
