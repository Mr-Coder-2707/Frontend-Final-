import { Settings, Cpu, FileCheck2, ChartColumn } from "lucide-react";
import { PILLARS } from "@/lib/content";
import { CalcMock, ComplianceMock, InsightMock, ReportMock } from "./mocks";
import { Reveal } from "./reveal";
import { Section, SectionHeading } from "./section";
import { cn } from "@/lib/utils";

const ICONS = {
  settings: Settings,
  cpu: Cpu,
  "file-check": FileCheck2,
  chart: ChartColumn,
} as const;

const MOCKS = {
  calc: CalcMock,
  insight: InsightMock,
  compliance: ComplianceMock,
  report: ReportMock,
} as const;

export function Platform() {
  return (
    <Section id="platform" className="border-y border-border/70 bg-cream-deep/50">
      <SectionHeading
        eyebrow="The platform"
        title={
          <>
            Everything you need to manage your carbon footprint
          </>
        }
        lede="One connected workspace — accurate calculations, AI analysis, local compliance and professional reporting."
      />

      <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
        {PILLARS.map((p, i) => {
          const Icon = ICONS[p.icon];
          const Mock = MOCKS[p.mock];
          return (
            <Reveal
              key={p.id}
              delay={0.04 * i}
              className={cn(p.wide ? "lg:col-span-7" : "lg:col-span-5")}
            >
              <article className="hairline-card flex h-full flex-col gap-5 p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-forest-800">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                      {p.tag}
                    </p>
                    <h3 className="display mt-1 text-xl font-semibold text-foreground sm:text-2xl">
                      {p.title}
                    </h3>
                  </div>
                </div>
                <p className="max-w-lg text-[15px] leading-relaxed text-muted-foreground">
                  {p.desc}
                </p>
                <div className="mt-auto pt-1">
                  {/* Demo mat stages each mock inside the card */}
                  <div className="demo-mat rounded-lg border border-border/70 p-3 sm:p-4">
                    <Mock compact />
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
