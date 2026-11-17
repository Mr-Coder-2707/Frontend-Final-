import Image from "next/image";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/mascot.png"
      alt="Carbona mascot"
      width={145}
      height={112}
      priority
      className={cn("h-10 w-auto", className)}
    />
  );
}

export function Logo({
  className,
  tone = "dark",
  size = "md",
}: {
  className?: string;
  tone?: "dark" | "light";
  size?: "sm" | "md";
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={size === "sm" ? "h-8 w-auto" : "h-10 w-auto"} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-arabic font-bold",
            size === "sm" ? "text-lg" : "text-xl",
            tone === "light" ? "text-cream" : "text-foreground"
          )}
          dir="rtl"
          lang="ar"
        >
          كربونا
        </span>
        <span
          className={cn(
            "font-sans font-bold uppercase tracking-[0.14em]",
            size === "sm" ? "text-[10px]" : "text-[11px]",
            tone === "light" ? "text-cream/80" : "text-foreground/85"
          )}
        >
          Carbona
        </span>
      </span>
    </span>
  );
}
