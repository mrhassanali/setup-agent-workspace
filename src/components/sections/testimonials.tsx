import { Quote } from "lucide-react";
import { Section } from "@/components/common/section";
import { Badge } from "@/components/ui/badge";
import { sectionIds } from "@/config/site";
import { testimonials } from "@/content/landing";

/**
 * Label for the badge shown on invented quotes. `landing.ts` has no field for it
 * and is read-only for this ticket; move it there if the copy ever needs editing.
 */
export const PLACEHOLDER_BADGE_LABEL = "Placeholder";

// TODO: replace — every quote in `testimonials` is a placeholder (`placeholder: true`)
// until real, approved partner testimonials are available.

/**
 * Section 8: testimonials. A static grid of quote cards (no carousel, no client JS):
 * 1 column on mobile, 3 from `md`. Each card is a `<figure>` with a `<blockquote>`
 * and `<figcaption>`; cards flagged `placeholder: true` carry a visible badge so
 * invented quotes cannot be mistaken for real ones.
 */
export function TestimonialsSection() {
  return (
    <Section
      id={sectionIds.testimonials}
      variant="default"
      heading={testimonials.heading}
      intro={testimonials.intro}
    >
      <ul role="list" className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
        {testimonials.items.map((item, i) => (
          <li key={`${item.name}-${i}`} data-testid="testimonial" className="flex min-w-0">
            <figure
              data-placeholder={item.placeholder || undefined}
              className="bg-card text-card-foreground ring-border flex w-full min-w-0 flex-col gap-4 rounded-xl p-6 shadow-sm ring-1"
            >
              <div className="flex items-start justify-between gap-3">
                <Quote aria-hidden="true" className="text-primary size-7 shrink-0" />
                {item.placeholder ? <Badge>{PLACEHOLDER_BADGE_LABEL}</Badge> : null}
              </div>
              <blockquote className="flex-1 text-base text-pretty break-words">
                <p>{item.quote}</p>
              </blockquote>
              <figcaption className="border-border border-t pt-4 text-sm">
                <span className="block font-semibold break-words">{item.name}</span>
                <span className="text-muted-foreground block break-words">{item.role}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
