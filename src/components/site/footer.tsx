import { FOOTER_LINKS } from "@/lib/content";
import { Logo } from "./logo";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto bg-forest-950 text-cream">
      <div className="shell py-14">
        <div className="grid gap-10 md:grid-cols-[1.2fr_2fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-4 max-w-xs text-[14.5px] leading-relaxed text-cream/70">
              Carbon accounting for Egyptian businesses — calculate, analyze,
              reduce and report with confidence.
            </p>
            <p className="mt-3 font-arabic text-[15px] text-cream/60 text-left" lang="ar" dir="rtl">
              من أجل مصر أكثر استدامة
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3"
          >
            {FOOTER_LINKS.map((col) => (
              <div key={col.title}>
                <p className="eyebrow text-cream/60">{col.title}</p>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a
                        href={l.href}
                        className="text-[14.5px] text-cream/80 transition-colors hover:text-cream"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-cream/15 pt-6 sm:flex-row sm:items-center">
          <p className="text-[13px] text-cream/60">
            © {year} Carbona. All rights reserved.
          </p>
          <p className="font-mono text-[11px] tracking-[0.14em] text-cream/45">
            FOR A CLEANER, MORE SUSTAINABLE EGYPT
          </p>
        </div>
      </div>
    </footer>
  );
}
