import Link from "next/link";
import { Icon } from "@/components/common/icon";
import { Section } from "@/components/common/section";
import { ForCountiesVisual } from "@/components/sections/for-counties-visual";
import { Button } from "@/components/ui/button";
import { sectionIds } from "@/config/site";
import { forCounties } from "@/content/landing";

const HEADING_ID = `${sectionIds.forCounties}-heading`;

/**
 * Section 7: for counties and organizations. Split layout: text, benefit
 * checklist and CTA beside a decorative admin-portal visual on `lg`, stacked
 * on smaller screens. Copy comes from `forCounties` in `src/content/landing.ts`;
 * the CTA targets the demo request section id from `src/config/site.ts`.
 */
export function ForCountiesSection() {
  return (
    <Section id={sectionIds.forCounties} variant="muted" aria-labelledby={HEADING_ID}>
      <div
        data-testid="for-counties-layout"
        className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16"
      >
        <div className="min-w-0">
          <h2
            id={HEADING_ID}
            className="text-3xl font-bold tracking-tight text-balance md:text-4xl"
          >
            {forCounties.heading}
          </h2>
          <p className="text-muted-foreground mt-4 text-lg text-pretty">{forCounties.body}</p>

          <ul role="list" className="mt-8 space-y-3">
            {forCounties.benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3">
                <Icon
                  name={forCounties.benefitIcon}
                  className="text-accent-text mt-0.5 size-5 shrink-0"
                />
                <span className="min-w-0 text-base text-pretty break-words">{benefit}</span>
              </li>
            ))}
          </ul>

          <Button asChild size="lg" className="mt-8 h-12 px-6 text-base">
            <Link href={`#${sectionIds.requestDemo}`}>{forCounties.cta.label}</Link>
          </Button>
        </div>

        <div className="flex min-w-0 justify-center lg:justify-end">
          <ForCountiesVisual />
        </div>
      </div>
    </Section>
  );
}
