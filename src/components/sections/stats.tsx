import { Section } from "@/components/common/section";
import { sectionIds } from "@/config/site";
import { stats } from "@/content/landing";

// Stub from T4 (page shell). T7 replaces the body; keep the id, variant and heading contract.
export function StatsSection() {
  return <Section id={sectionIds.stats} variant="muted" heading={stats.heading} />;
}
