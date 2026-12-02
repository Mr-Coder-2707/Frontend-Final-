"use client";

import { create } from "zustand";
import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import type { SessionUser } from "@/lib/api/types";
import { useSkinStore } from "@/store/skin";

type SessionState = {
  user: SessionUser | null;
  status: "loading" | "authenticated" | "unauthenticated" | "error";
  load: () => Promise<void>;
  setUser: (user: SessionUser | null) => void;
  logout: () => Promise<void>;
};

/**
 * The account's saved skin preference is adopted whenever an
 * authenticated session lands (sign-in, session restore, or a profile
 * update echoing back), so a user's theme follows them across devices.
 */
function adoptSkinFromUser(user: SessionUser | null) {
  if (user?.preferences?.skin !== undefined) {
    useSkinStore.getState().adoptServer(user.preferences.skin);
  }
}

export const useSession = create<SessionState>((set) => ({
  user: null,
  status: "loading",
  load: async () => {
    set({ status: "loading" });
    try {
      const user = await authApi.me();
      adoptSkinFromUser(user);
      set({ user, status: "authenticated" });
    } catch (error) {
      set({
        user: null,
        status: error instanceof ApiError && error.status === 401 ? "unauthenticated" : "error",
      });
    }
  },
  setUser: (user) => {
    adoptSkinFromUser(user);
    set({ user, status: user ? "authenticated" : "unauthenticated" });
  },
  logout: async () => {
    try {
      await authApi.logout();
    } finally {
      set({ user: null, status: "unauthenticated" });
      // Sign-out returns the device to its own default look unless the
      // visitor had already picked a skin locally before signing in.
      const skinStore = useSkinStore.getState();
      if (skinStore.skin !== "carbona" && !skinStore.chosen) skinStore.reset();
    }
  },
}));
