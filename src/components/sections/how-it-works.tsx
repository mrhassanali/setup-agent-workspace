import { Section } from "@/components/common/section";
import { sectionIds } from "@/config/site";
import { howItWorks } from "@/content/landing";

// Stub from T4 (page shell). T9 replaces the body; keep the id, variant and heading contract.
export function HowItWorksSection() {
  return (
    <Section
      id={sectionIds.howItWorks}
      variant="muted"
      heading={howItWorks.heading}
      intro={howItWorks.intro}
    />
  );
}
