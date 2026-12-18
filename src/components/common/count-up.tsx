"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/components/common/reveal";
import { cn } from "@/lib/utils";

export type CountUpProps = {
  /** Final value. Always present in the server-rendered HTML. */
  value: number;
  prefix?: string;
  suffix?: string;
  /** Animation length in ms (motion allowed only). */
  duration?: number;
  /** BCP 47 locale for number grouping, e.g. "2,500". */
  locale?: string;
  className?: string;
};

export const COUNT_UP_DEFAULT_DURATION = 1600;

export function formatCountUp(value: number, locale = "en-US", prefix = "", suffix = "") {
  return `${prefix}${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value)}${suffix}`;
}

/** Ease-out cubic: fast start, gentle finish. */
function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Number that counts up from 0 to `value` once, the first time it scrolls into view.
 *
 * - The server-rendered HTML (and no-JS view) shows the final value.
 * - Screen readers always get the final value from a visually hidden copy; the
 *   animated digits are `aria-hidden`, so nothing is announced mid-count.
 * - With `prefers-reduced-motion: reduce` (or no IntersectionObserver) the final
 *   value is shown immediately and nothing animates.
 *
 * Digits are written straight to the DOM through a ref, so animating does not
 * re-render React on every frame.
 */
export function CountUp({
  value,
  prefix = "",
  suffix = "",
  duration = COUNT_UP_DEFAULT_DURATION,
  locale = "en-US",
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const done = useRef(false);
  const reducedMotion = usePrefersReducedMotion();
  const finalText = formatCountUp(value, locale, prefix, suffix);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const showFinal = () => {
      node.textContent = finalText;
    };

    if (done.current || reducedMotion || typeof IntersectionObserver === "undefined") {
      showFinal();
      return;
    }

    let frame = 0;
    node.textContent = formatCountUp(0, locale, prefix, suffix);

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        done.current = true;
        if (duration <= 0 || typeof requestAnimationFrame !== "function") {
          showFinal();
          return;
        }
        let start: number | null = null;
        const step = (now: number) => {
          if (start === null) start = now;
          const progress = Math.min((now - start) / duration, 1);
          node.textContent = formatCountUp(
            Math.round(value * easeOutCubic(progress)),
            locale,
            prefix,
            suffix,
          );
          if (progress < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.3 },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
      // Never leave a half-counted number behind (e.g. reduced motion toggled mid-count).
      showFinal();
    };
  }, [value, prefix, suffix, duration, locale, reducedMotion, finalText]);

  return (
    <span className={cn("tabular-nums", className)}>
      <span className="sr-only">{finalText}</span>
      <span ref={ref} aria-hidden="true" data-count-up="">
        {finalText}
      </span>
    </span>
  );
}
