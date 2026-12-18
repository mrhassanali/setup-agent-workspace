import { Section } from "@/components/common/section";
import { sectionIds } from "@/config/site";
import { careCategories } from "@/content/landing";

// Stub from T4 (page shell). T10 replaces the body; keep the id, variant and heading contract.
export function CareCategoriesSection() {
  return (
    <Section
      id={sectionIds.careCategories}
      variant="default"
      heading={careCategories.heading}
      intro={careCategories.intro}
    />
  );
}
