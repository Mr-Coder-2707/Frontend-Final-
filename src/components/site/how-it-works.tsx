import { STEPS } from "@/lib/content";
import { CalcMock, CollectMock, InsightMock, ReportMock } from "./mocks";
import { Reveal } from "./reveal";
import { Section, SectionHeading } from "./section";
import { cn } from "@/lib/utils";

const MOCKS = {
  collect: CollectMock,
  calc: CalcMock,
  insight: InsightMock,
  report: ReportMock,
} as const;

export function HowItWorks() {
  return (
    <Section id="how-it-works">
      <SectionHeading
        eyebrow="How it works"
        title={
          <>
            From raw data to <span className="text-forest-800">audit-ready reports</span>
          </>
        }
        lede="Four steps, one guided workspace. Carbona turns the records your company already produces into a footprint you can measure, reduce and report."
      />

      <div className="mt-14 flex flex-col gap-12 sm:gap-16">
        {STEPS.map((step, i) => {
          const Mock = MOCKS[step.mock];
          const flipped = i % 2 === 1;
          return (
            <Reveal key={step.num} delay={0.05}>
              <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-14">
                <div className={cn(flipped ? "lg:order-2" : "lg:order-1")}>
                  <div className="flex items-center gap-2.5">
                    <span className="num-badge">{step.num}</span>
                    <span className="font-mono text-[11.5px] font-medium uppercase tracking-[0.18em] text-forest-700">
                      {step.key}
                    </span>
                  </div>
                  <h3 className="display mt-4 text-2xl font-semibold leading-snug text-foreground sm:text-[1.75rem]">
                    {step.title}
                  </h3>
                  <p className="mt-3 max-w-lg text-[15.5px] leading-relaxed text-muted-foreground">
                    {step.desc}
                  </p>
                </div>
                <div className={cn("mx-auto w-full max-w-md", flipped ? "lg:order-1" : "lg:order-2")}>
                  {/* Demo mat — the namethatui exhibit surface */}
                  <div className="demo-mat rounded-xl border border-border/80 p-4 sm:p-7">
                    <Mock />
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
