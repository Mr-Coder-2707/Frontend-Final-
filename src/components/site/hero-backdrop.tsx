"use client";

import { useI18n } from "@/lib/i18n";

/**
 * Hero scenic backdrop — the CARBONA organic-wave motif.
 *
 * Soft cream washes drawn as inline SVG so every fill reads from the brand
 * design tokens (adapts to light/dark automatically) instead of a flattened
 * bitmap. The composition is mirrored in RTL so the heavy wave keeps sitting
 * behind the globe on the visual end side.
 */
export function HeroBackdrop() {
  const { dir } = useI18n();

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden"
      style={dir === "rtl" ? { transform: "scaleX(-1)" } : undefined}
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        role="presentation"
      >
        {/* Top-start flowing blob */}
        <path
          d="M0 128 C152 140 296 230 340 342 C364 404 322 452 238 458 C138 466 44 432 0 484 Z"
          fill="var(--cream-deep)"
          opacity="0.85"
        />
        {/* Left mid wash */}
        <path
          d="M0 528 C118 548 236 606 296 684 C326 728 296 764 234 772 C146 782 58 760 0 802 Z"
          fill="var(--sand-100)"
          opacity="0.9"
        />
        {/* End-side vertical band — sits behind the globe */}
        <path
          d="M1440 92 C1330 126 1214 242 1178 394 C1142 546 1214 668 1354 706 C1382 714 1414 718 1440 720 Z"
          fill="var(--sand-200)"
          opacity="0.5"
        />
        {/* Bottom sweep across the page */}
        <path
          d="M1440 588 C1300 620 1158 668 1008 706 C798 760 468 776 298 820 C178 852 78 872 0 896 L0 900 H1440 Z"
          fill="var(--cream-deep)"
          opacity="0.7"
        />
        {/* Soft end-bottom accent */}
        <path
          d="M1440 650 C1364 666 1274 700 1194 744 C1256 792 1350 812 1440 800 Z"
          fill="var(--sand-300)"
          opacity="0.28"
        />
      </svg>
    </div>
  );
}
