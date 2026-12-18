import { Section } from "@/components/common/section";
import { sectionIds } from "@/config/site";
import { demoRequest } from "@/content/landing";

// Stub from T4 (page shell). T14 replaces the body; keep the id, variant and heading contract.
export function DemoRequestSection() {
  return (
    <Section
      id={sectionIds.requestDemo}
      variant="primary"
      heading={demoRequest.heading}
      intro={demoRequest.text}
    />
  );
}
