import { ShieldCheck, FileSearch, Users } from "lucide-react";
import { COMPLIANCE_POINTS } from "@/lib/content";
import { DashboardMock } from "./mocks";
import { Reveal } from "./reveal";
import { Section } from "./section";

const POINT_ICONS = [ShieldCheck, FileSearch, Users] as const;

export function Compliance() {
  return (
    <Section id="compliance" className="overflow-hidden bg-forest-950">
      {/* subtle grid texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(250,241,222,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(250,241,222,0.05) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 size-[640px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(46,148,80,0.13),transparent)]"
      />

      <div className="relative grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <span className="eyebrow text-cream/70">Egyptian regulations</span>
          <h2 className="display mt-4 text-3xl font-semibold leading-[1.12] text-cream sm:text-4xl lg:text-[2.75rem]">
            Reporting that holds up,{" "}
            <span className="text-cream/65">at home.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-cream/75 sm:text-lg">
            Carbona is built in Egypt, for Egyptian businesses — with local
            compliance support at its core, so your reporting is ready the first
            time you submit it.
          </p>
          <ul className="mt-8 flex flex-col gap-5">
            {COMPLIANCE_POINTS.map((point, i) => {
              const Icon = POINT_ICONS[i];
              return (
                <li key={point.title} className="flex gap-4">
                  <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg border border-cream/15 bg-cream/5 text-cream">
                    <Icon className="size-4.5" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-[15.5px] font-semibold text-cream">
                      {point.title}
                    </span>
                    <span className="mt-1 block max-w-md text-[14.5px] leading-relaxed text-cream/70">
                      {point.desc}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </Reveal>

        <Reveal delay={0.12} className="relative">
          <div className="rounded-2xl bg-cream/95 p-2.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.5)]">
            <DashboardMock />
          </div>
          <p className="mt-4 text-center font-mono text-[11px] tracking-[0.14em] text-cream/50">
            ONE WORKSPACE · SCOPES 1 · 2 · 3 · REPORTING YEAR 2025
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
