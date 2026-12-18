import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Section } from "@/components/common/section";
import { HeroMockup } from "@/components/sections/hero-mockup";
import { Button } from "@/components/ui/button";
import { hero } from "@/content/landing";

/** Id of the hero h1. The hero has no nav anchor, so it is not in `sectionIds`. */
export const HERO_HEADING_ID = "hero-heading";

/**
 * Section 2: hero. Server Component (no client JS). Text and CTAs come from
 * `hero` in `src/content/landing.ts`; the visual is a decorative JSX mockup.
 */
export function HeroSection() {
  return (
    <Section
      variant="default"
      aria-labelledby={HERO_HEADING_ID}
      className="from-primary-100 via-primary-50 to-background relative isolate overflow-hidden bg-linear-to-b"
    >
      {/* Decorative dot pattern built from theme tokens. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(var(--color-primary-200)_1px,transparent_1px)] mask-b-from-40% bg-size-[22px_22px]"
      />
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="min-w-0 text-center lg:text-left">
          <h1
            id={HERO_HEADING_ID}
            className="text-primary text-4xl font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl"
          >
            {hero.headline}
          </h1>
          <p className="text-muted-foreground mx-auto mt-6 max-w-xl text-lg text-pretty lg:mx-0">
            {hero.subheadline}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <Link href={hero.primaryCta.href}>{hero.primaryCta.label}</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
              <Link href={hero.secondaryCta.href}>{hero.secondaryCta.label}</Link>
            </Button>
          </div>
          <p className="text-foreground mt-6 flex items-center justify-center gap-2 text-sm font-medium lg:justify-start">
            <ShieldCheck className="text-accent-text size-4" aria-hidden="true" focusable="false" />
            {hero.trustLine}
          </p>
        </div>
        <HeroMockup className="mx-auto lg:mr-0" />
      </div>
    </Section>
  );
}
