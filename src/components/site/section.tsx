import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

export function Section({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn("relative py-16 sm:py-24", className)}>
      <div className="shell">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lede,
  align = "center",
  tone = "dark",
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede?: string;
  align?: "center" | "start";
  tone?: "dark" | "light";
  className?: string;
}) {
  const isCenter = align === "center";
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-4",
        isCenter ? "items-center text-center" : "items-start text-left",
        className
      )}
    >
      <span
        className={cn(
          "eyebrow",
          tone === "light" && "text-cream/70"
        )}
      >
        {eyebrow}
      </span>
      <h2
        className={cn(
          "display text-3xl font-semibold leading-[1.12] sm:text-4xl lg:text-[2.75rem]",
          tone === "light" ? "text-cream" : "text-foreground"
        )}
      >
        {title}
      </h2>
      {lede ? (
        <p
          className={cn(
            "max-w-2xl text-base leading-relaxed sm:text-lg",
            tone === "light" ? "text-cream/75" : "text-muted-foreground",
            isCenter && "mx-auto"
          )}
        >
          {lede}
        </p>
      ) : null}
    </Reveal>
  );
}
