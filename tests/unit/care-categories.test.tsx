import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CareCategoriesSection } from "@/components/sections/care-categories";
import { sectionIds } from "@/config/site";
import { careCategories } from "@/content/landing";

function renderSection() {
  const utils = render(<CareCategoriesSection />);
  const section = screen.getByRole("region", { name: careCategories.heading });
  return { ...utils, section };
}

describe("CareCategoriesSection", () => {
  it("renders the section with its id, heading and intro", () => {
    const { section } = renderSection();
    expect(section).toHaveAttribute("id", sectionIds.careCategories);
    expect(
      within(section).getByRole("heading", { level: 2, name: careCategories.heading }),
    ).toBeVisible();
    expect(within(section).getByText(careCategories.intro)).toBeVisible();
  });

  it("renders 7 tiles in landing.ts order, each with name, description and icon", () => {
    const { section } = renderSection();
    const list = within(section).getByRole("list");
    const tiles = within(list).getAllByRole("listitem");
    expect(careCategories.items).toHaveLength(7);
    expect(tiles).toHaveLength(7);

    tiles.forEach((tile, i) => {
      const item = careCategories.items[i]!;
      expect(within(tile).getByRole("heading", { level: 3, name: item.name })).toBeVisible();
      expect(within(tile).getByText(item.description)).toBeVisible();
      const svgs = tile.querySelectorAll("svg");
      expect(svgs).toHaveLength(1);
      // lucide adds a kebab-case class per icon, e.g. `lucide-heart-handshake`.
      const kebab = item.icon.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
      expect(svgs[0]!.getAttribute("class")).toContain(`lucide-${kebab}`);
      // Icons are decorative; the tile name carries the meaning.
      expect(svgs[0]).toHaveAttribute("aria-hidden", "true");
    });
  });

  it("tiles are not links or buttons and are not focusable", () => {
    const { section } = renderSection();
    expect(within(section).queryAllByRole("link")).toHaveLength(0);
    expect(within(section).queryAllByRole("button")).toHaveLength(0);
    expect(section.querySelectorAll("a, button, [tabindex], [onclick]")).toHaveLength(0);

    const focusable = section.querySelectorAll(
      'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]',
    );
    expect(focusable).toHaveLength(0);

    within(section)
      .getAllByRole("listitem")
      .forEach((tile) => {
        tile.focus();
        expect(document.activeElement).not.toBe(tile);
      });
  });

  it("uses a mobile-first grid: 1 column, 2 from sm, 4 on desktop", () => {
    const { section } = renderSection();
    const list = within(section).getByRole("list");
    expect(list.className).toMatch(/(^|\s)grid-cols-1(\s|$)/);
    expect(list.className).toContain("sm:grid-cols-2");
    expect(list.className).toContain("lg:grid-cols-4");
  });
});
