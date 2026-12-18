import { Section } from "@/components/common/section";
import { sectionIds } from "@/config/site";
import { faq } from "@/content/landing";

// Stub from T4 (page shell). T13 replaces the body; keep the id, variant and heading contract.
export function FaqSection() {
  return <Section id={sectionIds.faq} variant="muted" heading={faq.heading} intro={faq.intro} />;
}
