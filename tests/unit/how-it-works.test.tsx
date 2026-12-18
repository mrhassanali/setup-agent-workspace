import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HowItWorksSection } from "@/components/sections/how-it-works";
import { sectionIds } from "@/config/site";
import { howItWorks } from "@/content/landing";

describe("HowItWorksSection", () => {
  it("uses the how-it-works section id and is labelled by its heading", () => {
    const { container } = render(<HowItWorksSection />);
    const section = container.querySelector("section");
    expect(sectionIds.howItWorks).toBe("how-it-works");
    expect(section).toHaveAttribute("id", "how-it-works");
    expect(screen.getByRole("region", { name: howItWorks.heading })).toBe(section);
    expect(screen.getByText(howItWorks.intro)).toBeInTheDocument();
  });

  it("renders the 4 steps from landing.ts as an ordered list, in order", () => {
    render(<HowItWorksSection />);
    const list = screen.getByTestId("how-it-works-steps");
    expect(list.tagName).toBe("OL");
    const items = within(list).getAllByRole("listitem");
    expect(howItWorks.steps).toHaveLength(4);
    expect(items).toHaveLength(howItWorks.steps.length);

    howItWorks.steps.forEach((step, index) => {
      const item = items[index];
      expect(within(item).getByRole("heading", { level: 3, name: step.title })).toBeInTheDocument();
      expect(within(item).getByText(step.description)).toBeInTheDocument();
      // Visible number, announced as "Step N".
      expect(within(item).getByTestId("how-it-works-marker")).toHaveTextContent(
        `Step ${index + 1}`,
      );
    });
  });

  it("draws connectors between steps: vertical by default, horizontal from lg", () => {
    render(<HowItWorksSection />);
    const items = screen.getAllByTestId("how-it-works-step");
    const between = items.length - 1;

    const vertical = screen.getAllByTestId("how-it-works-connector-vertical");
    const horizontal = screen.getAllByTestId("how-it-works-connector-horizontal");
    expect(vertical).toHaveLength(between);
    expect(horizontal).toHaveLength(between);

    for (const v of vertical) {
      expect(v).toHaveAttribute("aria-hidden", "true");
      expect(v).toHaveClass("lg:hidden");
    }
    for (const h of horizontal) {
      expect(h).toHaveAttribute("aria-hidden", "true");
      expect(h).toHaveClass("hidden", "lg:block");
    }
    // The last step has no outgoing connector.
    const last = items[items.length - 1];
    expect(within(last).queryByTestId("how-it-works-connector-vertical")).toBeNull();
    expect(within(last).queryByTestId("how-it-works-connector-horizontal")).toBeNull();

    // Stacked on mobile, 4 columns from lg.
    const list = screen.getByTestId("how-it-works-steps");
    expect(list).toHaveClass("grid-cols-1", "lg:grid-cols-4");
  });

  it("renders step icons as decorative", () => {
    const { container } = render(<HowItWorksSection />);
    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(howItWorks.steps.length);
    svgs.forEach((svg) => expect(svg).toHaveAttribute("aria-hidden", "true"));
  });

  it("has no motion classes and no hardcoded colors or step text", () => {
    const source = readFileSync(
      join(process.cwd(), "src/components/sections/how-it-works.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/#[0-9a-f]{3,8}\b|\[(?:#|rgb|hsl|oklch)/i);
    expect(source).not.toMatch(/\banimate-|transition/);
    for (const step of howItWorks.steps) {
      expect(source).not.toContain(step.title);
    }
  });
});
