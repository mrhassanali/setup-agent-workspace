import { Icon } from "@/components/common/icon";
import { Section } from "@/components/common/section";
import { sectionIds } from "@/config/site";
import { features } from "@/content/landing";

/**
 * Section 4: features. Card grid (1 column on mobile, 2 on `md`, 3 on `lg`).
 * All text and icons come from `features` in `src/content/landing.ts`.
 * The hover lift/shadow only applies under `motion-safe:`, so users who prefer
 * reduced motion get a static card.
 */
export function FeaturesSection() {
  return (
    <Section
      id={sectionIds.features}
      variant="default"
      heading={features.heading}
      intro={features.intro}
    >
      <ul role="list" className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {features.items.map((feature) => (
          <li
            key={feature.title}
            data-feature-card=""
            className="bg-card text-card-foreground ring-border motion-safe:hover:ring-primary/30 flex min-w-0 flex-col rounded-xl p-6 shadow-sm ring-1 motion-safe:transition motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-lg"
          >
            <span className="bg-primary/10 text-primary mb-4 inline-flex size-12 shrink-0 items-center justify-center rounded-lg">
              <Icon name={feature.icon} className="size-6" />
            </span>
            <h3 className="text-lg font-semibold text-balance">{feature.title}</h3>
            <p className="text-muted-foreground mt-2 text-base text-pretty">
              {feature.description}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
