"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_SKIN,
  isThemeSkin,
  type ThemeSkin,
} from "@/lib/skins";

/**
 * Runtime skin store — the single source of truth for the active theme
 * skin. Persisted to localStorage (key: "carbona-skin") with deferred
 * hydration, mirroring the i18n store so the first client render matches
 * the server output. The pre-paint boot script applies the stored value
 * to <html> before first paint, so there is never a flash of the default
 * skin while React hydrates.
 */
type SkinState = {
  skin: ThemeSkin;
  /** True once the choice is deliberate (local or adopted from the account). */
  chosen: boolean;
  setSkin: (skin: ThemeSkin) => void;
  /** Adopt a skin saved on the user's account (server wins at sign-in). */
  adoptServer: (skin: unknown) => void;
  /** Reset to the brand default (e.g. on sign-out). */
  reset: () => void;
};

export const useSkinStore = create<SkinState>()(
  persist(
    (set) => ({
      skin: DEFAULT_SKIN,
      chosen: false,
      setSkin: (skin) => set({ skin, chosen: true }),
      adoptServer: (skin) => {
        if (isThemeSkin(skin)) set({ skin, chosen: true });
      },
      reset: () => set({ skin: DEFAULT_SKIN, chosen: false }),
    }),
    {
      name: "carbona-skin",
      skipHydration: true,
    },
  ),
);

/** Hydrate the persisted skin (call once after mount, like the i18n store). */
export function rehydrateSkinStore(): Promise<void> {
  return Promise.resolve(useSkinStore.persist.rehydrate());
}
