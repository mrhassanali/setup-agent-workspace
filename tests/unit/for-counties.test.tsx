import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ForCountiesSection } from "@/components/sections/for-counties";
import { sectionIds } from "@/config/site";
import { forCounties } from "@/content/landing";

function renderSection() {
  const utils = render(<ForCountiesSection />);
  const section = screen.getByRole("region", { name: forCounties.heading });
  return { ...utils, section };
}

describe("ForCountiesSection", () => {
  it("renders the section with id for-counties, heading and body", () => {
    const { section } = renderSection();
    expect(sectionIds.forCounties).toBe("for-counties");
    expect(section).toHaveAttribute("id", "for-counties");
    expect(
      within(section).getByRole("heading", { level: 2, name: forCounties.heading }),
    ).toBeVisible();
    expect(within(section).getByText(forCounties.body)).toBeVisible();
  });

  it("renders the benefits as a <ul> checklist of 5-6 items with decorative check icons", () => {
    const { section } = renderSection();
    const lists = within(section).getAllByRole("list");
    expect(lists).toHaveLength(1);
    const list = lists[0]!;
    expect(list.tagName).toBe("UL");

    const items = within(list).getAllByRole("listitem");
    expect(items.length).toBeGreaterThanOrEqual(5);
    expect(items.length).toBeLessThanOrEqual(6);
    expect(items).toHaveLength(forCounties.benefits.length);

    items.forEach((item, i) => {
      expect(item).toHaveTextContent(forCounties.benefits[i]!);
      const svgs = item.querySelectorAll("svg");
      expect(svgs).toHaveLength(1);
      expect(svgs[0]!.getAttribute("class")).toContain("lucide-circle-check");
      expect(svgs[0]).toHaveAttribute("aria-hidden", "true");
    });
  });

  it('has a "Talk to Our Team" link to #request-demo', () => {
    const { section } = renderSection();
    const links = within(section).getAllByRole("link");
    expect(links).toHaveLength(1);
    const cta = within(section).getByRole("link", { name: forCounties.cta.label });
    expect(cta).toHaveTextContent("Talk to Our Team");
    expect(cta).toHaveAttribute("href", `#${sectionIds.requestDemo}`);
    expect(cta).toHaveAttribute("href", "#request-demo");
    expect(cta.getAttribute("href")).toBe(forCounties.cta.href);
  });

  it("uses a split layout: stacked on mobile, two columns on lg", () => {
    const { section } = renderSection();
    const layout = within(section).getByTestId("for-counties-layout");
    expect(layout.className).toMatch(/(^|\s)grid-cols-1(\s|$)/);
    expect(layout.className).toContain("lg:grid-cols-2");
    expect(layout.children).toHaveLength(2);
    // Text first, visual second, in DOM and reading order.
    expect(layout.children[0]).toContainElement(within(section).getByRole("heading"));
    expect(layout.children[1]).toContainElement(within(section).getByTestId("for-counties-visual"));
  });

  it("the visual is decorative and hidden from assistive technology", () => {
    const { section } = renderSection();
    const visual = within(section).getByTestId("for-counties-visual");
    expect(visual).toHaveAttribute("aria-hidden", "true");
    expect(visual.querySelectorAll("a, button, img, [tabindex]")).toHaveLength(0);
    expect(visual.textContent).toBe("");
  });
});
