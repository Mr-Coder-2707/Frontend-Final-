"use client";

import { create } from "zustand";
import { authApi } from "@/lib/api/auth";
import type { SessionUser } from "@/lib/api/types";

type SessionState = {
  user: SessionUser | null;
  status: "loading" | "authenticated" | "unauthenticated";
  load: () => Promise<void>;
  setUser: (user: SessionUser | null) => void;
  logout: () => Promise<void>;
};

export const useSession = create<SessionState>((set) => ({
  user: null,
  status: "loading",
  load: async () => {
    try {
      const user = await authApi.me();
      set({ user, status: "authenticated" });
    } catch {
      set({ user: null, status: "unauthenticated" });
    }
  },
  setUser: (user) => set({ user, status: user ? "authenticated" : "unauthenticated" }),
  logout: async () => {
    try {
      await authApi.logout();
    } finally {
      set({ user: null, status: "unauthenticated" });
    }
  },
}));
