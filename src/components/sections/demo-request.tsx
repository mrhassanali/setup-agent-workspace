import { Section } from "@/components/common/section";
import { DemoRequestForm } from "@/components/sections/demo-request-form";
import { sectionIds } from "@/config/site";
import { demoRequest } from "@/content/landing";

/**
 * Section 10: Request a demo. Dark teal (`primary`) section with the heading
 * and text from `demoRequest` in `src/content/landing.ts`.
 *
 * This file stays a Server Component; only `DemoRequestForm` is a client
 * component. The form sits in a white card so labels, inputs and error
 * messages keep AA contrast on the dark teal background.
 */
export function DemoRequestSection() {
  const headingId = `${sectionIds.requestDemo}-heading`;

  return (
    <Section
      id={sectionIds.requestDemo}
      variant="primary"
      heading={demoRequest.heading}
      headingId={headingId}
      intro={demoRequest.text}
    >
      <DemoRequestForm labelledBy={headingId} />
    </Section>
  );
}
