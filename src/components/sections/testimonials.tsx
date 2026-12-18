import { Section } from "@/components/common/section";
import { sectionIds } from "@/config/site";
import { testimonials } from "@/content/landing";

// Stub from T4 (page shell). T12 replaces the body; keep the id, variant and heading contract.
export function TestimonialsSection() {
  return (
    <Section
      id={sectionIds.testimonials}
      variant="default"
      heading={testimonials.heading}
      intro={testimonials.intro}
    />
  );
}
