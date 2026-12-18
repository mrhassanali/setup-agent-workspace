import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FeaturesSection } from "@/components/sections/features";
import { sectionIds } from "@/config/site";
import { features } from "@/content/landing";

function cards() {
  return within(screen.getByRole("list")).getAllByRole("listitem");
}

describe("FeaturesSection", () => {
  it("keeps the section id, default variant and labelled heading", () => {
    const { container } = render(<FeaturesSection />);
    const section = container.querySelector("section")!;
    expect(section).toHaveAttribute("id", sectionIds.features);
    expect(section).toHaveAttribute("data-variant", "default");
    expect(screen.getByRole("region", { name: features.heading })).toBe(section);
  });

  it("renders the heading as h2 and the intro from landing.ts", () => {
    render(<FeaturesSection />);
    expect(screen.getByRole("heading", { level: 2, name: features.heading })).toBeInTheDocument();
    expect(screen.getByText(features.intro)).toBeInTheDocument();
  });

  it("renders 6 cards with icon, h3 title and description from landing.ts", () => {
    render(<FeaturesSection />);
    const items = cards();
    expect(items).toHaveLength(features.items.length);
    expect(items).toHaveLength(6);
    features.items.forEach((feature, i) => {
      const card = items[i];
      expect(
        within(card).getByRole("heading", { level: 3, name: feature.title }),
      ).toBeInTheDocument();
      expect(within(card).getByText(feature.description)).toBeInTheDocument();
      const icon = card.querySelector("svg")!;
      expect(icon).not.toBeNull();
      expect(icon).toHaveAttribute("aria-hidden", "true");
    });
  });

  it("only uses h2 for the section and h3 for cards", () => {
    render(<FeaturesSection />);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(6);
    expect(screen.queryAllByRole("heading", { level: 1 })).toHaveLength(0);
    expect(screen.queryAllByRole("heading", { level: 4 })).toHaveLength(0);
  });

  it("uses 1 column on mobile, 2 on md and 3 on lg", () => {
    render(<FeaturesSection />);
    const list = screen.getByRole("list");
    expect(list).toHaveClass("grid", "grid-cols-1", "md:grid-cols-2", "lg:grid-cols-3");
  });

  it("applies hover lift, shadow and transition only under motion-safe:", () => {
    render(<FeaturesSection />);
    for (const card of cards()) {
      const classes = Array.from(card.classList);
      expect(classes).toContain("motion-safe:hover:-translate-y-1");
      expect(classes).toContain("motion-safe:hover:shadow-lg");
      const unguarded = classes.filter(
        (c) =>
          !c.startsWith("motion-safe:") &&
          (c.includes("hover:") || c.startsWith("transition") || c.includes("translate")),
      );
      expect(unguarded).toEqual([]);
    }
  });
});
