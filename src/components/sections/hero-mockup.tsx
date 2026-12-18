import { Clock, MapPin, Phone, Search } from "lucide-react";
import { Icon } from "@/components/common/icon";
import type { IconName } from "@/content/landing";
import { cn } from "@/lib/utils";

/** Category chips shown in the mockup (icons only, no copy). */
const MOCK_CATEGORY_ICONS: IconName[] = ["Hospital", "Siren", "Stethoscope", "Brain"];

/** Listing rows: icon plus relative bar widths so rows look different. */
const MOCK_LISTINGS: { icon: IconName; titleWidth: string; metaWidth: string; open: boolean }[] = [
  { icon: "Hospital", titleWidth: "w-3/4", metaWidth: "w-1/2", open: true },
  { icon: "Siren", titleWidth: "w-2/3", metaWidth: "w-2/5", open: true },
  { icon: "Stethoscope", titleWidth: "w-4/5", metaWidth: "w-1/3", open: false },
];

/** A placeholder text line. */
function Bar({ className }: { className?: string }) {
  return <span className={cn("bg-primary-200 block h-2 rounded-full", className)} />;
}

/**
 * Decorative illustration of a provider directory on a laptop-style browser
 * window, with a small phone card on larger screens. Pure JSX/CSS (no images,
 * no client JS) and hidden from assistive technology.
 */
export function HeroMockup({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      data-testid="hero-mockup"
      className={cn("relative w-full max-w-xl select-none", className)}
    >
      {/* Browser window */}
      <div className="border-border bg-card shadow-primary/10 overflow-hidden rounded-2xl border shadow-xl">
        {/* Title bar */}
        <div className="border-border bg-primary-50 flex items-center gap-2 border-b px-4 py-3">
          <span className="bg-primary-200 size-2.5 rounded-full" />
          <span className="bg-primary-200 size-2.5 rounded-full" />
          <span className="bg-primary-200 size-2.5 rounded-full" />
          <span className="bg-background ml-3 h-5 flex-1 rounded-md" />
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Search box */}
          <div className="border-border bg-background flex items-center gap-2 rounded-lg border px-3 py-2.5">
            <Search className="text-primary size-4" aria-hidden="true" focusable="false" />
            <Bar className="w-1/2" />
            <span className="bg-primary text-primary-foreground ml-auto flex size-6 items-center justify-center rounded-md">
              <MapPin className="size-3.5" aria-hidden="true" focusable="false" />
            </span>
          </div>

          {/* Category chips */}
          <div className="grid grid-cols-4 gap-2">
            {MOCK_CATEGORY_ICONS.map((name, i) => (
              <div
                key={name}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-lg border p-2",
                  i === 0
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-primary-50 text-primary",
                )}
              >
                <Icon name={name} className="size-4" />
                <span
                  className={cn(
                    "block h-1.5 w-3/4 rounded-full",
                    i === 0 ? "bg-primary-foreground/60" : "bg-primary-200",
                  )}
                />
              </div>
            ))}
          </div>

          {/* Listings */}
          <ul className="space-y-2.5">
            {MOCK_LISTINGS.map((item) => (
              <li
                key={item.icon}
                className="border-border bg-background flex items-center gap-3 rounded-xl border p-3"
              >
                <span className="bg-primary-100 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                  <Icon name={item.icon} className="size-4.5" />
                </span>
                <span className="min-w-0 flex-1 space-y-1.5">
                  <Bar className={cn("bg-primary/70", item.titleWidth)} />
                  <span className="flex items-center gap-1.5">
                    <Clock
                      className="text-muted-foreground size-3"
                      aria-hidden="true"
                      focusable="false"
                    />
                    <Bar className={cn("h-1.5", item.metaWidth)} />
                  </span>
                </span>
                <span
                  className={cn(
                    "h-5 w-10 shrink-0 rounded-full sm:w-12",
                    item.open ? "bg-accent/80" : "bg-primary-200",
                  )}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Phone card: only on large screens, kept inside the column bounds. */}
      <div className="border-primary bg-card shadow-primary/20 absolute right-4 -bottom-8 hidden w-40 rounded-3xl border-4 p-3 shadow-2xl lg:block">
        <span className="bg-primary-200 mx-auto mb-3 block h-1.5 w-10 rounded-full" />
        <span className="flex items-center gap-2">
          <span className="bg-primary-100 text-primary flex size-8 items-center justify-center rounded-lg">
            <Icon name="Hospital" className="size-4" />
          </span>
          <span className="flex-1 space-y-1">
            <Bar className="bg-primary/70 w-full" />
            <Bar className="h-1.5 w-2/3" />
          </span>
        </span>
        <span className="mt-3 flex gap-2">
          <span className="bg-primary text-primary-foreground flex h-7 flex-1 items-center justify-center rounded-lg">
            <Phone className="size-3.5" aria-hidden="true" focusable="false" />
          </span>
          <span className="border-primary text-primary flex h-7 flex-1 items-center justify-center rounded-lg border">
            <MapPin className="size-3.5" aria-hidden="true" focusable="false" />
          </span>
        </span>
      </div>
    </div>
  );
}
