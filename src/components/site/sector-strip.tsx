import { Leaf } from "lucide-react";
import { SECTORS } from "@/lib/content";

export function SectorStrip() {
  const row = [...SECTORS, ...SECTORS];
  return (
    <div
      aria-label="Industries Carbona is built for"
      className="border-y border-border/70 bg-cream-deep/60"
    >
      <div className="group relative overflow-hidden py-3.5">
        <div className="flex w-max animate-[marquee-x_36s_linear_infinite] items-center gap-8 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {row.map((s, i) => (
            <span
              key={`${s}-${i}`}
              className="flex items-center gap-8 font-mono text-[12px] font-medium uppercase tracking-[0.16em] text-muted-foreground"
            >
              {s}
              <Leaf className="size-3 text-forest-700/50" aria-hidden />
            </span>
          ))}
        </div>
        {/* edge fades */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background to-transparent"
        />
      </div>
    </div>
  );
}
