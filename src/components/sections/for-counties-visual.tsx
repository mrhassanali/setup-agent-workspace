import { Building2, LayoutGrid, ListChecks, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

/** Relative bar heights for the small analytics chart. */
const CHART_BARS = ["h-1/3", "h-1/2", "h-2/5", "h-3/4", "h-3/5", "h-full", "h-4/5"];

/** Workspace tiles: one per tenant, distinguished by bar widths only (no names). */
const WORKSPACES: { titleWidth: string; active: boolean }[] = [
  { titleWidth: "w-3/4", active: true },
  { titleWidth: "w-1/2", active: false },
  { titleWidth: "w-2/3", active: false },
];

/** A placeholder text line. */
function Bar({ className }: { className?: string }) {
  return <span className={cn("bg-primary-200 block h-2 rounded-full", className)} />;
}

/**
 * Decorative illustration of the admin portal: a sidebar, separate tenant
 * workspaces and a small analytics chart. Pure JSX/CSS (no images, no client
 * JS, no motion) and hidden from assistive technology.
 */
export function ForCountiesVisual({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      data-testid="for-counties-visual"
      className={cn("relative w-full max-w-xl select-none", className)}
    >
      <div className="border-border bg-card shadow-primary/10 flex overflow-hidden rounded-2xl border shadow-xl">
        {/* Sidebar */}
        <div className="bg-primary text-primary-foreground hidden w-14 shrink-0 flex-col items-center gap-4 py-5 sm:flex">
          <span className="bg-primary-foreground/20 size-8 rounded-lg" />
          <LayoutGrid className="size-5" aria-hidden="true" focusable="false" />
          <ListChecks className="size-5 opacity-70" aria-hidden="true" focusable="false" />
          <SlidersHorizontal className="size-5 opacity-70" aria-hidden="true" focusable="false" />
        </div>

        <div className="min-w-0 flex-1 space-y-4 p-4 sm:p-5">
          {/* Top bar */}
          <div className="flex items-center gap-3">
            <Bar className="w-1/3" />
            <span className="bg-primary-100 ml-auto h-6 w-16 rounded-md" />
          </div>

          {/* Tenant workspaces */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {WORKSPACES.map((ws, i) => (
              <div
                key={i}
                className={cn(
                  "flex min-w-0 flex-col gap-2 rounded-lg border p-2 sm:p-3",
                  ws.active ? "border-primary bg-primary-50" : "border-border bg-background",
                )}
              >
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-md",
                    ws.active
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary-100 text-primary",
                  )}
                >
                  <Building2 className="size-4" aria-hidden="true" focusable="false" />
                </span>
                <Bar className={ws.titleWidth} />
                <Bar className="w-1/3 opacity-60" />
              </div>
            ))}
          </div>

          {/* Analytics chart */}
          <div className="border-border bg-background rounded-lg border p-3 sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <Bar className="w-1/4" />
              <span className="bg-accent h-2 w-8 rounded-full" />
            </div>
            <div className="flex h-20 items-end gap-1.5 sm:h-24 sm:gap-2">
              {CHART_BARS.map((height, i) => (
                <span
                  key={i}
                  className={cn(
                    "flex-1 rounded-t-sm",
                    height,
                    i === CHART_BARS.length - 2 ? "bg-primary" : "bg-primary-200",
                  )}
                />
              ))}
            </div>
          </div>

          {/* Listing rows */}
          <div className="space-y-2">
            {["w-2/3", "w-1/2"].map((width) => (
              <div
                key={width}
                className="border-border flex items-center gap-3 rounded-lg border px-3 py-2"
              >
                <span className="bg-accent size-2 shrink-0 rounded-full" />
                <Bar className={width} />
                <span className="bg-primary-100 ml-auto h-4 w-10 shrink-0 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating status card */}
      <div className="border-border bg-card absolute -bottom-5 left-4 hidden items-center gap-3 rounded-xl border px-4 py-3 shadow-lg md:flex">
        <span className="bg-accent text-accent-foreground flex size-8 items-center justify-center rounded-full">
          <ListChecks className="size-4" aria-hidden="true" focusable="false" />
        </span>
        <span className="space-y-1.5">
          <Bar className="w-20" />
          <Bar className="w-12 opacity-60" />
        </span>
      </div>
    </div>
  );
}
