import { Section } from "@/components/common/section";
import { sectionIds } from "@/config/site";
import { features } from "@/content/landing";

// Stub from T4 (page shell). T8 replaces the body; keep the id, variant and heading contract.
export function FeaturesSection() {
  return (
    <Section
      id={sectionIds.features}
      variant="default"
      heading={features.heading}
      intro={features.intro}
    />
  );
}
