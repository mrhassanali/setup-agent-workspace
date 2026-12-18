import { CountUp } from "@/components/common/count-up";
import { Section } from "@/components/common/section";
import { sectionIds } from "@/config/site";
import { stats } from "@/content/landing";

/**
 * Section 3: key numbers. Stat cards in a 2x2 grid on mobile, 4 columns on desktop.
 * Values come from `stats` in `src/content/landing.ts`.
 */
// TODO: replace — the figures in `stats` are placeholders (`placeholder: true`) until real numbers are approved.
export function StatsSection() {
  return (
    <Section id={sectionIds.stats} variant="muted" heading={stats.heading}>
      <ul role="list" className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {stats.items.map((stat) => (
          <li
            key={stat.label}
            data-placeholder={stat.placeholder || undefined}
            className="bg-card text-card-foreground ring-border flex min-w-0 flex-col items-center justify-center rounded-xl px-3 py-6 text-center shadow-sm ring-1 sm:px-6 sm:py-8"
          >
            <CountUp
              value={stat.value}
              prefix={stat.prefix}
              suffix={stat.suffix}
              className="text-primary text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
            />
            <span className="text-muted-foreground mt-2 text-sm font-medium text-pretty sm:text-base">
              {stat.label}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
