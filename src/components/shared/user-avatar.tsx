"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

/** "Nile Cement" → "NC"; falls back to "C" for empty names. */
export function initialsOf(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "C"
  );
}

/**
 * The user's avatar with an initials fallback. Used wherever a person is
 * represented — the top bar, the profile settings, and team tables.
 */
export function UserAvatar({
  name,
  src,
  className,
  fallbackClassName,
}: {
  name: string;
  src?: string | null;
  className?: string;
  fallbackClassName?: string;
}) {
  return (
    <Avatar className={className}>
      {src ? (
        // Radix only renders the image once it has actually loaded, so broken
        // data URLs gracefully fall back to the initials below.
        <AvatarImage src={src} alt={name} className="object-cover" />
      ) : null}
      <AvatarFallback
        className={cn("bg-forest-800 text-xs font-semibold text-primary-foreground", fallbackClassName)}
      >
        {initialsOf(name)}
      </AvatarFallback>
    </Avatar>
  );
}
