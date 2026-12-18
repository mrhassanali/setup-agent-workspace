import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type SectionVariant = "default" | "muted" | "primary";

/** Background/foreground pairs per variant. Theme token classes only (no hex). */
export const sectionVariantClasses: Record<SectionVariant, string> = {
  default: "bg-background text-foreground",
  muted: "bg-muted text-foreground",
  primary: "bg-primary text-primary-foreground",
};

export type SectionProps = Omit<ComponentPropsWithoutRef<"section">, "title"> & {
  /** Anchor id, normally a value from `sectionIds` in `src/config/site.ts`. */
  id?: string;
  variant?: SectionVariant;
  /** Optional heading rendered at the top of the section and used as its accessible name. */
  heading?: ReactNode;
  /** Heading level; only the hero uses "h1". */
  headingAs?: "h1" | "h2";
  /** Id for the heading; defaults to `${id}-heading`. Needed when `id` is not set. */
  headingId?: string;
  /** Optional short intro paragraph under the heading. */
  intro?: ReactNode;
  /** Extra classes for the inner width container. */
  containerClassName?: string;
  children?: ReactNode;
};

/**
 * Page section wrapper: id, background variant, optional heading/intro, and
 * `scroll-margin-top` so anchored sections clear the sticky navbar.
 */
export function Section({
  id,
  variant = "default",
  heading,
  headingAs: HeadingTag = "h2",
  headingId,
  intro,
  className,
  containerClassName,
  children,
  ...props
}: SectionProps) {
  const resolvedHeadingId = heading ? (headingId ?? (id ? `${id}-heading` : undefined)) : undefined;

  return (
    <section
      id={id}
      data-variant={variant}
      aria-labelledby={resolvedHeadingId}
      className={cn("scroll-mt-20 py-16 md:py-24", sectionVariantClasses[variant], className)}
      {...props}
    >
      <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", containerClassName)}>
        {heading ? (
          <div className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
            <HeadingTag
              id={resolvedHeadingId}
              className="text-3xl font-bold tracking-tight text-balance md:text-4xl"
            >
              {heading}
            </HeadingTag>
            {intro ? (
              <p
                className={cn(
                  "mt-4 text-lg text-pretty",
                  variant === "primary" ? "text-primary-foreground/90" : "text-muted-foreground",
                )}
              >
                {intro}
              </p>
            ) : null}
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}
