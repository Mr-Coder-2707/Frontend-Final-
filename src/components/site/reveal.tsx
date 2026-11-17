"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Subtle scroll-reveal wrapper used across the landing page.
 * Children start slightly shifted and transparent, then settle into place
 * once they enter the viewport (runs once). Honours prefers-reduced-motion
 * by rendering content statically with no transform or transition.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  /** Stagger offset in milliseconds (applied to the transition only). */
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  // Start as "reduced" so the server render and the first client render show
  // content (no hidden flash); the effect below opts into the animation.
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || !("IntersectionObserver" in window)) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;

    // Arm the animation one frame after mount: content is server-rendered
    // (and first-painted) visible, then hidden just before it is observed.
    const frame = requestAnimationFrame(() => setAnimate(true));
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" },
    );
    observer.observe(node);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      style={animate && delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        animate && "transition-[opacity,translate] duration-500 ease-out",
        animate && !visible && "translate-y-3 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
