import { Icon } from "@/components/common/icon";
import { Section } from "@/components/common/section";
import { sectionIds } from "@/config/site";
import { careCategories } from "@/content/landing";

/**
 * Section 6: care categories. Informational tiles (not links or buttons) in a grid:
 * 1 column on small phones, 2 from `sm`, 4 on desktop. Content comes from
 * `careCategories` in `src/content/landing.ts`.
 */
export function CareCategoriesSection() {
  return (
    <Section
      id={sectionIds.careCategories}
      variant="default"
      heading={careCategories.heading}
      intro={careCategories.intro}
    >
      <ul role="list" className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
        {careCategories.items.map((category) => (
          <li
            key={category.name}
            data-testid="care-category"
            className="bg-card text-card-foreground ring-border flex min-w-0 items-start gap-4 rounded-xl p-5 shadow-sm ring-1 lg:flex-col lg:p-6"
          >
            <span className="bg-primary/10 text-primary flex size-12 shrink-0 items-center justify-center rounded-lg">
              <Icon name={category.icon} className="size-6" />
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-balance break-words">{category.name}</h3>
              <p className="text-muted-foreground mt-1 text-sm text-pretty">
                {category.description}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
