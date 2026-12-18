import { Section } from "@/components/common/section";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { sectionIds } from "@/config/site";
import { faq } from "@/content/landing";

/**
 * Section 9: FAQ. Questions and answers from `faq` in `src/content/landing.ts`,
 * rendered with the shadcn Accordion (Radix): one item open at a time, and the
 * open item can be closed again. Each question is an `h3` with a button
 * trigger that exposes `aria-expanded`; Enter/Space toggle it and the arrow
 * keys move between triggers.
 *
 * This file stays a Server Component; only the Accordion primitives are client
 * components. The open/close height animation is turned off under
 * `prefers-reduced-motion: reduce` (`motion-reduce:` below, on top of the
 * global rule in `globals.css`).
 */
export function FaqSection() {
  return (
    <Section id={sectionIds.faq} variant="muted" heading={faq.heading} intro={faq.intro}>
      <Accordion
        type="single"
        collapsible
        data-testid="faq-accordion"
        className="bg-card text-card-foreground mx-auto max-w-3xl rounded-xl border px-4 shadow-sm sm:px-6 motion-reduce:[&_[data-slot=accordion-content]]:animate-none motion-reduce:[&_[data-slot=accordion-trigger]]:transition-none"
      >
        {faq.items.map((item, index) => (
          <AccordionItem key={item.question} value={`faq-${index}`} data-testid="faq-item">
            <AccordionTrigger className="focus-visible:ring-ring **:data-[slot=accordion-trigger-icon]:text-primary min-h-11 items-center py-4 text-base font-semibold focus-visible:ring-2">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground pb-4 text-base text-pretty">
              <p>{item.answer}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  );
}
