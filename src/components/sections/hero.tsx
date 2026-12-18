import { Section } from "@/components/common/section";
import { hero } from "@/content/landing";

/** Id of the hero h1. The hero has no nav anchor, so it is not in `sectionIds`. */
export const HERO_HEADING_ID = "hero-heading";

// Stub from T4 (page shell). T6 replaces the body; keep the single h1 and its id.
export function HeroSection() {
  return (
    <Section
      variant="default"
      heading={hero.headline}
      headingAs="h1"
      headingId={HERO_HEADING_ID}
      intro={hero.subheadline}
    />
  );
}
