/**
 * CARBONA theme skins — registry shared by the switcher UI, the
 * persistence store and the pre-paint boot script.
 *
 * A skin is a complete visual personality expressed purely through design
 * tokens (see globals.css). It is applied by setting `data-skin` on <html>,
 * so light/dark mode (next-themes) and skin remain orthogonal dimensions.
 */

export const THEME_SKINS = ["carbona", "pastel", "glass", "clay", "toon"] as const;

export type ThemeSkin = (typeof THEME_SKINS)[number];

export const DEFAULT_SKIN: ThemeSkin = "carbona";

export function isThemeSkin(value: unknown): value is ThemeSkin {
  return typeof value === "string" && (THEME_SKINS as readonly string[]).includes(value);
}

/** localStorage key used by the zustand persist store (read by boot script). */
export const SKIN_STORAGE_KEY = "carbona-skin";

/**
 * Swatch set used by the switcher previews — a miniature snapshot of each
 * skin's light personality (page, card, ink, primary accent, warm accent).
 */
export type SkinSwatch = {
  page: string;
  card: string;
  ink: string;
  accent: string;
  warm: string;
  /** Page background for the mini preview (gradients allowed). */
  pageCss: string;
};

export const SKIN_SWATCHES: Record<ThemeSkin, SkinSwatch> = {
  carbona: {
    page: "#faf1de",
    card: "#fffdf4",
    ink: "#16241b",
    accent: "#0b4e24",
    warm: "#e9a83f",
    pageCss: "linear-gradient(135deg, #faf1de 0%, #f4e9d0 100%)",
  },
  pastel: {
    page: "#f0e2fa",
    card: "#fffef9",
    ink: "#1c2158",
    accent: "#6a5cd6",
    warm: "#f2c94c",
    pageCss: "linear-gradient(135deg, #f3e6fb 0%, #e9d8f6 100%)",
  },
  glass: {
    page: "#6c8bf0",
    card: "rgba(255, 255, 255, 0.35)",
    ink: "#ffffff",
    accent: "#ffffff",
    warm: "#ffd47e",
    pageCss: "linear-gradient(135deg, #7a5ce8 0%, #6c8bf0 34%, #58b0e8 62%, #b266e0 100%)",
  },
  clay: {
    page: "#edeafb",
    card: "#ffffff",
    ink: "#2b2850",
    accent: "#7c6cf2",
    warm: "#f2a97e",
    pageCss: "linear-gradient(135deg, #f1eefc 0%, #e3ddfa 100%)",
  },
  toon: {
    page: "#f6f1e3",
    card: "#fffdf6",
    ink: "#14171f",
    accent: "#23c26b",
    warm: "#f7d96c",
    pageCss: "linear-gradient(135deg, #f7f2e4 0%, #efe8d2 100%)",
  },
};

/** Ordered registry — drives both the header menu and the settings grid. */
export const SKIN_ORDER: ThemeSkin[] = ["carbona", "pastel", "glass", "clay", "toon"];
