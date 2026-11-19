"use client";

import type { CSSProperties } from "react";
import { Check, Palette } from "lucide-react";
import { useSkinStore } from "@/store/skin";
import { useSession } from "@/store/session";
import { settingsApi } from "@/lib/api/settings";
import {
  SKIN_ORDER,
  SKIN_SWATCHES,
  type ThemeSkin,
} from "@/lib/skins";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/**
 * Miniature dashboard mock rendered from a skin's swatch set — used by
 * both the topbar menu and the settings grid so users preview a skin's
 * personality before committing to it.
 */
export function SkinPreview({ skin, className }: { skin: ThemeSkin; className?: string }) {
  const sw = SKIN_SWATCHES[skin];
  /* Toon previews wear the skin's signature ink outlines + hard mini shadows. */
  const toon = skin === "toon";
  const toonCard: CSSProperties | undefined = toon
    ? { border: `1.5px solid ${sw.ink}`, boxShadow: `1.5px 1.5px 0 0 ${sw.ink}` }
    : undefined;
  return (
    <div
      aria-hidden="true"
      className={cn("flex gap-1.5 overflow-hidden rounded-md p-1.5", className)}
      style={{
        background: sw.pageCss,
        ...(toon ? { border: `1.5px solid ${sw.ink}` } : { border: "1px solid rgba(0,0,0,0.1)" }),
      }}
    >
      {/* sidebar strip */}
      <div
        className="w-2 shrink-0 rounded-[3px]"
        style={{
          background: sw.ink,
          opacity: 0.92,
          ...(toon ? { borderRadius: 3, boxShadow: `1px 1px 0 0 ${sw.ink}` } : null),
        }}
      />
      {/* content column */}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex gap-1.5">
          <div
            className="flex h-6 flex-1 flex-col justify-center gap-[3px] rounded-[4px] p-1"
            style={{ background: sw.card, ...(toonCard ?? {}) }}
          >
            <span className="block h-[3px] w-3/5 rounded-full" style={{ background: sw.accent }} />
            <span className="block h-[3px] w-2/5 rounded-full opacity-40" style={{ background: sw.ink }} />
          </div>
          <div
            className="flex h-6 flex-1 flex-col justify-center gap-[3px] rounded-[4px] p-1"
            style={{ background: sw.warm, ...(toonCard ?? {}) }}
          >
            <span className="block h-[3px] w-1/2 rounded-full opacity-70" style={{ background: sw.ink }} />
            <span className="block h-[3px] w-3/5 rounded-full opacity-40" style={{ background: sw.ink }} />
          </div>
        </div>
        <div
          className="flex flex-1 items-end gap-[3px] rounded-[4px] p-1.5"
          style={{ background: sw.card, ...(toonCard ?? {}) }}
        >
          <span className="block w-full rounded-t-[2px]" style={{ height: "38%", background: sw.accent }} />
          <span className="block w-full rounded-t-[2px]" style={{ height: "72%", background: sw.accent, opacity: 0.55 }} />
          <span className="block w-full rounded-t-[2px]" style={{ height: "55%", background: sw.warm }} />
          <span className="block w-full rounded-t-[2px]" style={{ height: "88%", background: sw.accent, opacity: 0.8 }} />
        </div>
      </div>
    </div>
  );
}

function SkinOption({
  skin,
  active,
  onSelect,
  compact,
}: {
  skin: ThemeSkin;
  active: boolean;
  onSelect: (skin: ThemeSkin) => void;
  compact?: boolean;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={() => onSelect(skin)}
      aria-pressed={active}
      className={cn(
        "group relative flex w-full items-center gap-3 rounded-lg border p-2 text-start transition-colors",
        "hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-ring",
        active ? "border-ring bg-accent/50" : "border-border",
      )}
    >
      <SkinPreview skin={skin} className={cn(compact ? "h-11 w-16 shrink-0" : "h-16 w-24 shrink-0")} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">
          {t(`settings.preferences.skins.${skin}.name`)}
        </span>
        <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
          {t(`settings.preferences.skins.${skin}.desc`)}
        </span>
      </span>
      {active && (
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-3" aria-hidden="true" />
        </span>
      )}
    </button>
  );
}

/**
 * Compact popover switcher for the app topbar — mirrors the language
 * toggle's placement so the controls read as one family. Signed-in
 * changes are also persisted to the account preferences (fire-and-forget,
 * silent) so the theme follows the user across devices, exactly like the
 * Settings grid does.
 */
export function SkinMenu() {
  const { t } = useI18n();
  const skin = useSkinStore((s) => s.skin);
  const setSkin = useSkinStore((s) => s.setSkin);
  const signedIn = useSession((s) => s.status === "authenticated");

  const handleSelect = (s: ThemeSkin) => {
    setSkin(s);
    if (signedIn) void settingsApi.updatePreferences({ skin: s }).catch(() => undefined);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("app.topbar.themeMenu")}>
          <Palette className="size-[18px]" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[320px] p-3">
        <p className="text-sm font-semibold">{t("settings.preferences.themeStyle")}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{t("settings.preferences.themeStyleDesc")}</p>
        <div className="mt-3 space-y-1.5">
          {SKIN_ORDER.map((s) => (
            <SkinOption key={s} skin={s} active={s === skin} onSelect={handleSelect} compact />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/**
 * Full-size grid for Settings → Preferences. `onSelect` lets the settings
 * page additionally persist the choice to the user's account preferences.
 */
export function SkinGrid({ onSelect }: { onSelect?: (skin: ThemeSkin) => void }) {
  const { t } = useI18n();
  const skin = useSkinStore((s) => s.skin);
  const setSkin = useSkinStore((s) => s.setSkin);

  const handleSelect = (s: ThemeSkin) => {
    setSkin(s);
    onSelect?.(s);
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {SKIN_ORDER.map((s) => (
        <SkinOption key={s} skin={s} active={s === skin} onSelect={handleSelect} />
      ))}
    </div>
  );
}
