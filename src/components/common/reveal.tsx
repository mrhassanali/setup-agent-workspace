"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener?.("change", onChange);
  return () => mql.removeEventListener?.("change", onChange);
}

function getReducedMotion() {
  return typeof window.matchMedia === "function" && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

const noopSubscribe = () => () => {};
const hasIntersectionObserver = () => typeof IntersectionObserver !== "undefined";

/** True when the user asked for reduced motion. False on the server. */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
}

export type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Delay in ms before the entrance transition starts (motion allowed only). */
  delay?: number;
};

/**
 * Fades and slides content in when it scrolls into view.
 *
 * Hidden/transition classes use the `motion-safe:` variant, so with
 * `prefers-reduced-motion: reduce` content is never hidden by CSS and shows
 * immediately. JS also marks it visible at once under reduced motion.
 */
export function Reveal({ children, className, delay }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const canObserve = useSyncExternalStore(noopSubscribe, hasIntersectionObserver, () => true);
  const [inView, setInView] = useState(false);
  const visible = reducedMotion || !canObserve || inView;

  useEffect(() => {
    const node = ref.current;
    if (visible || !node || !canObserve) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, canObserve]);

  return (
    <div
      ref={ref}
      data-reveal={visible ? "visible" : "hidden"}
      style={delay && !reducedMotion ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        "motion-safe:transition-[opacity,translate] motion-safe:duration-700 motion-safe:ease-out",
        !visible && "motion-safe:translate-y-6 motion-safe:opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
