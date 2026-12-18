import { Section } from "@/components/common/section";
import { sectionIds } from "@/config/site";
import { forCounties } from "@/content/landing";

// Stub from T4 (page shell). T11 replaces the body; keep the id, variant and heading contract.
export function ForCountiesSection() {
  return (
    <Section
      id={sectionIds.forCounties}
      variant="muted"
      heading={forCounties.heading}
      intro={forCounties.body}
    />
  );
}
