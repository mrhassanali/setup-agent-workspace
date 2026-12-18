import { Icon } from "@/components/common/icon";
import { Section } from "@/components/common/section";
import { sectionIds } from "@/config/site";
import { howItWorks } from "@/content/landing";

/**
 * Section 5: how it works. Numbered steps from `howItWorks` in
 * `src/content/landing.ts`, rendered as an ordered list.
 *
 * Mobile-first: a vertical timeline (number markers down the left with a line
 * joining them). From `lg` the steps sit in a row with horizontal connectors
 * between the markers. The timeline is static, so there is no motion to
 * disable under `prefers-reduced-motion`.
 */
export function HowItWorksSection() {
  const { steps } = howItWorks;

  return (
    <Section
      id={sectionIds.howItWorks}
      variant="muted"
      heading={howItWorks.heading}
      intro={howItWorks.intro}
    >
      <ol
        role="list"
        data-testid="how-it-works-steps"
        className="mx-auto grid max-w-xl grid-cols-1 lg:max-w-none lg:grid-cols-4"
      >
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          return (
            <li
              key={step.title}
              data-testid="how-it-works-step"
              className="relative flex min-w-0 gap-4 pb-10 last:pb-0 lg:flex-col lg:items-center lg:px-4 lg:pb-0 lg:text-center"
            >
              {!isLast ? (
                <>
                  {/* Vertical connector (mobile/tablet): from this marker down to the next. */}
                  <span
                    aria-hidden="true"
                    data-testid="how-it-works-connector-vertical"
                    className="bg-primary/30 absolute top-14 bottom-2 left-6 w-0.5 -translate-x-1/2 lg:hidden"
                  />
                  {/* Horizontal connector (lg+): from this marker across to the next. */}
                  <span
                    aria-hidden="true"
                    data-testid="how-it-works-connector-horizontal"
                    className="bg-primary/30 absolute top-6 right-[calc(-50%+2rem)] left-[calc(50%+2rem)] hidden h-0.5 -translate-y-1/2 lg:block"
                  />
                </>
              ) : null}

              <span
                data-testid="how-it-works-marker"
                className="bg-primary text-primary-foreground ring-muted relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full text-lg font-bold shadow-sm ring-4"
              >
                <span className="sr-only">Step </span>
                {index + 1}
              </span>

              <div className="min-w-0 pt-1 lg:mt-5 lg:pt-0">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-pretty lg:justify-center">
                  <Icon name={step.icon} className="text-primary size-5 shrink-0" />
                  <span>{step.title}</span>
                </h3>
                <p className="text-muted-foreground mt-2 text-base text-pretty">
                  {step.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
