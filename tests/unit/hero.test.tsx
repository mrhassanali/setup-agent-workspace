import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HERO_HEADING_ID, HeroSection } from "@/components/sections/hero";
import { HeroMockup } from "@/components/sections/hero-mockup";
import { sectionIds } from "@/config/site";
import { hero } from "@/content/landing";

const HEX_OR_ARBITRARY_COLOR = /#[0-9a-f]{3,8}\b|\[(?:#|rgb|hsl|oklch)/i;

function readSource(file: string) {
  return readFileSync(join(process.cwd(), "src/components/sections", file), "utf8");
}

describe("HeroSection", () => {
  it("renders exactly one h1 with the headline from landing.ts", () => {
    render(<HeroSection />);
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(hero.headline);
    expect(headings[0]).toHaveAttribute("id", HERO_HEADING_ID);
  });

  it("is a region labelled by the headline", () => {
    const { container } = render(<HeroSection />);
    const section = container.querySelector("section")!;
    expect(section).toHaveAttribute("aria-labelledby", HERO_HEADING_ID);
    expect(screen.getByRole("region", { name: hero.headline })).toBe(section);
  });

  it("renders the subheadline and trust line from landing.ts", () => {
    render(<HeroSection />);
    expect(screen.getByText(hero.subheadline)).toBeInTheDocument();
    expect(screen.getByText(hero.trustLine)).toBeInTheDocument();
  });

  it("renders the primary CTA to #request-demo with the primary button style", () => {
    render(<HeroSection />);
    const link = screen.getByRole("link", { name: hero.primaryCta.label });
    expect(hero.primaryCta.label).toBe("Request a Demo");
    expect(link).toHaveAttribute("href", `#${sectionIds.requestDemo}`);
    expect(link).toHaveAttribute("data-variant", "default");
    expect(link).toHaveClass("bg-primary", "text-primary-foreground");
  });

  it("renders the secondary CTA to #how-it-works with the outline button style", () => {
    render(<HeroSection />);
    const link = screen.getByRole("link", { name: hero.secondaryCta.label });
    expect(hero.secondaryCta.label).toBe("See How It Works");
    expect(link).toHaveAttribute("href", `#${sectionIds.howItWorks}`);
    expect(link).toHaveAttribute("data-variant", "outline");
  });

  it("uses a primary-token gradient background and no hex values", () => {
    const { container } = render(<HeroSection />);
    const section = container.querySelector("section")!;
    expect(section.className).toMatch(/bg-linear-to-/);
    expect(section.className).toMatch(/from-primary-/);
    for (const el of [section, ...Array.from(section.querySelectorAll("*"))]) {
      const cls = el.getAttribute("class") ?? "";
      expect(cls).not.toMatch(HEX_OR_ARBITRARY_COLOR);
    }
  });

  it("lays out text and mockup side by side on desktop, stacked on mobile", () => {
    render(<HeroSection />);
    const mockup = screen.getByTestId("hero-mockup");
    const grid = mockup.parentElement!;
    expect(grid).toHaveClass("grid", "lg:grid-cols-2");
    expect(grid).not.toHaveClass("grid-cols-2");
    // Text column first, mockup second (so it sits right on desktop, below on mobile).
    expect(grid.lastElementChild).toBe(mockup);
    expect(
      within(grid.firstElementChild as HTMLElement).getByRole("heading", { level: 1 }),
    ).toBeInTheDocument();
  });

  it("is a Server Component (no 'use client', no hooks)", () => {
    for (const file of ["hero.tsx", "hero-mockup.tsx"]) {
      const source = readSource(file);
      expect(source).not.toMatch(/["']use client["']/);
      expect(source).not.toMatch(/\buse(State|Effect|LayoutEffect|Ref|Reducer)\b/);
      expect(source).not.toMatch(/\bon[A-Z]\w*=/);
    }
  });
});

describe("HeroMockup", () => {
  it("is decorative: aria-hidden with no accessible text or focusable elements", () => {
    const { container } = render(<HeroMockup />);
    const mockup = screen.getByTestId("hero-mockup");
    expect(mockup).toHaveAttribute("aria-hidden", "true");
    expect(mockup.textContent?.trim()).toBe("");
    expect(container.querySelectorAll("a, button, input, img, [tabindex]")).toHaveLength(0);
  });

  it("is built from JSX/SVG only (no raster images) and cannot overflow its column", () => {
    const { container } = render(<HeroMockup />);
    expect(container.querySelector("img, picture")).toBeNull();
    expect(container.querySelectorAll("svg").length).toBeGreaterThan(0);
    const mockup = screen.getByTestId("hero-mockup");
    expect(mockup).toHaveClass("w-full", "max-w-xl");
    // No fixed widths wider than a 360px viewport on the always-visible parts.
    expect(mockup.innerHTML).not.toMatch(/\b(?:min-)?w-\[\d{3,}px\]/);
  });
});
