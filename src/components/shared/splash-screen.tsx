"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, MotionConfig, usePresence, useReducedMotion } from "framer-motion";
import { useI18n } from "@/lib/i18n";

/**
 * CARBONA SplashScreen — the branded loading surface shown while the
 * session resolves (and during auth-route redirects).
 *
 * Shares its visual language with the static pre-hydration boot splash in
 * layout.tsx (see .splash-* classes in globals.css), so the handoff from
 * first paint to hydrated app is pixel-identical and seamless.
 *
 * Progress is a single eased indicator driven by requestAnimationFrame:
 * it approaches ~90% while work is in flight and snaps to 100% during the
 * exit choreography. All copy is localized (EN/AR) and RTL-aware.
 */

const STEP_INTERVAL_MS = 1100;
const CAP = 90; // hold near-completion until the exit begins
const EXIT_RELEASE_MS = 480; // matches the exit transition duration

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const EASE_IN = [0.4, 0, 1, 1] as const;

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { when: "beforeChildren", staggerChildren: 0.09, duration: 0.2 },
  },
  exit: {
    opacity: 0,
    scale: 1.03,
    transition: { duration: 0.42, ease: EASE_IN },
  },
};

const rise = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } },
};

export function SplashScreen() {
  const { t } = useI18n();
  const [isPresent, safeToRemove] = usePresence();
  const reduceMotion = useReducedMotion();

  const [stepIndex, setStepIndex] = useState(0);
  const progressRef = useRef(6);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);

  const steps = [t("splash.step1"), t("splash.step2"), t("splash.step3")];

  // Exit choreography: fill the bar to 100% while the surface fades, then
  // explicitly release the splash once the exit transition has elapsed.
  useEffect(() => {
    if (!isPresent) {
      const timer = window.setTimeout(() => safeToRemove(), EXIT_RELEASE_MS);
      return () => window.clearTimeout(timer);
    }
  }, [isPresent, safeToRemove]);

  useEffect(() => {
    // Reduced motion: a quiet static indicator instead of animated progress.
    if (reduceMotion) {
      const value = isPresent ? CAP : 100;
      if (fillRef.current) fillRef.current.style.width = `${value}%`;
      if (pctRef.current) pctRef.current.textContent = `${Math.round(value)}%`;
      return;
    }

    let raf = 0;
    let last = performance.now();
    const start = last;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;

      const cap = isPresent ? CAP : 100;
      progressRef.current += (cap - progressRef.current) * (1 - Math.exp(-dt * 1.6));
      const p = Math.min(progressRef.current, cap);

      if (fillRef.current) fillRef.current.style.width = `${p}%`;
      if (pctRef.current) pctRef.current.textContent = `${Math.round(p)}%`;

      // Same-value setState bails out of re-renders; only real step changes cost DOM.
      setStepIndex(Math.min(Math.floor((now - start) / STEP_INTERVAL_MS), steps.length - 1));

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPresent, reduceMotion, steps.length]);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="splash-surface"
        variants={container}
        initial="hidden"
        animate="show"
        exit="exit"
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <span className="sr-only">{t("splash.srLabel")}</span>

        <motion.div className="splash-inner" variants={rise}>
          <motion.div variants={rise} className="flex flex-col items-center">
            <Image
              src="/mascot.png"
              alt=""
              aria-hidden="true"
              width={145}
              height={112}
              priority
              className="splash-mascot animate-[splash-float_3.4s_ease-in-out_0.7s_infinite]"
            />
            <div className="splash-wordmark" aria-hidden="true">
              <span className="splash-ar" dir="rtl" lang="ar">
                كربونة
              </span>
              <span className="splash-en">CARBONA</span>
            </div>
          </motion.div>

          <motion.div variants={rise} className="flex flex-col items-center gap-2.5">
            <div className="splash-bar">
              <div ref={fillRef} className="splash-fill" style={{ width: "6%" }}>
                <span className="splash-sheen" aria-hidden="true" />
              </div>
            </div>
            <div className="relative flex h-5 items-center justify-center gap-3">
              {/* Keyed remount gives each step a soft fade-in without a nested
                  AnimatePresence (which would stall the outer exit unmount). */}
              <motion.span
                key={stepIndex}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="splash-step"
              >
                {steps[stepIndex]}
              </motion.span>
              <span ref={pctRef} className="splash-pct">
                6%
              </span>
            </div>
          </motion.div>
        </motion.div>

        <motion.p variants={rise} className="splash-footer">
          {t("splash.tagline")}
        </motion.p>
      </motion.div>
    </MotionConfig>
  );
}
