import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PLACEHOLDER_BADGE_LABEL, TestimonialsSection } from "@/components/sections/testimonials";
import { sectionIds } from "@/config/site";
import { testimonials } from "@/content/landing";

function renderSection() {
  const utils = render(<TestimonialsSection />);
  const section = screen.getByRole("region", { name: testimonials.heading });
  return { ...utils, section };
}

describe("TestimonialsSection", () => {
  it("renders the section with its id, heading and intro", () => {
    const { section } = renderSection();
    expect(section).toHaveAttribute("id", sectionIds.testimonials);
    expect(
      within(section).getByRole("heading", { level: 2, name: testimonials.heading }),
    ).toBeVisible();
    expect(within(section).getByText(testimonials.intro)).toBeVisible();
  });

  it("renders 3 cards from landing.ts using figure, blockquote and figcaption", () => {
    const { section } = renderSection();
    const cards = within(within(section).getByRole("list")).getAllByRole("listitem");
    expect(testimonials.items).toHaveLength(3);
    expect(cards).toHaveLength(3);

    cards.forEach((card, i) => {
      const item = testimonials.items[i]!;
      const figure = card.querySelector("figure");
      expect(figure).not.toBeNull();
      const blockquote = figure!.querySelector("blockquote");
      const figcaption = figure!.querySelector("figcaption");
      expect(blockquote).toHaveTextContent(item.quote);
      expect(figcaption).toHaveTextContent(item.name);
      expect(figcaption).toHaveTextContent(item.role);
      // The caption is the figure's last child, after the quote.
      expect(figure!.lastElementChild).toBe(figcaption);
    });
  });

  it("shows a visible Placeholder badge on every card flagged placeholder: true", () => {
    const { section } = renderSection();
    const cards = within(section).getAllByRole("listitem");
    expect(PLACEHOLDER_BADGE_LABEL).toBe("Placeholder");

    cards.forEach((card, i) => {
      const item = testimonials.items[i]!;
      const badge = card.querySelector('[data-slot="badge"]');
      if (item.placeholder) {
        expect(badge).not.toBeNull();
        expect(badge).toHaveTextContent(PLACEHOLDER_BADGE_LABEL);
        expect(badge).toBeVisible();
        expect(card.querySelector("figure")).toHaveAttribute("data-placeholder", "true");
      } else {
        expect(badge).toBeNull();
      }
    });
    // All current testimonials are invented, so all 3 must be badged.
    expect(testimonials.items.every((t) => t.placeholder)).toBe(true);
    expect(within(section).getAllByText(PLACEHOLDER_BADGE_LABEL)).toHaveLength(3);
  });

  it("is a static grid, not a carousel: 1 column on mobile, 3 from md, no controls", () => {
    const { section } = renderSection();
    const list = within(section).getByRole("list");
    expect(list.className).toMatch(/(^|\s)grid(\s|$)/);
    expect(list.className).toMatch(/(^|\s)grid-cols-1(\s|$)/);
    expect(list.className).toContain("md:grid-cols-3");
    expect(within(section).queryAllByRole("button")).toHaveLength(0);
    expect(within(section).queryAllByRole("tab")).toHaveLength(0);
    expect(section.querySelector('[aria-roledescription="carousel"]')).toBeNull();
  });

  it("is a Server Component (no 'use client' directive)", () => {
    const source = readFileSync(
      resolve(__dirname, "../../src/components/sections/testimonials.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/^\s*["']use client["']/m);
    expect(source).toContain("// TODO: replace");
  });
});
