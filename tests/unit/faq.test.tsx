import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FaqSection } from "@/components/sections/faq";
import { sectionIds } from "@/config/site";
import { faq } from "@/content/landing";

const source = readFileSync(join(process.cwd(), "src/components/sections/faq.tsx"), "utf8");

describe("FaqSection", () => {
  it("uses the faq section id and is labelled by its heading", () => {
    const { container } = render(<FaqSection />);
    const section = container.querySelector("section");
    expect(section).toHaveAttribute("id", sectionIds.faq);
    expect(screen.getByRole("region", { name: faq.heading })).toBe(section);
    expect(screen.getByText(faq.intro)).toBeInTheDocument();
  });

  it("renders the shadcn Accordion with the 6 items from landing.ts, all closed", () => {
    render(<FaqSection />);
    const accordion = screen.getByTestId("faq-accordion");
    expect(accordion).toHaveAttribute("data-slot", "accordion");
    expect(faq.items).toHaveLength(6);

    const items = within(accordion).getAllByTestId("faq-item");
    expect(items).toHaveLength(faq.items.length);
    faq.items.forEach((item, index) => {
      const heading = within(items[index]).getByRole("heading", { level: 3 });
      const trigger = within(heading).getByRole("button", { name: item.question });
      expect(trigger).toHaveAttribute("aria-expanded", "false");
    });
    expect(source).toMatch(/from "@\/components\/ui\/accordion"/);
  });

  it("opens an item to reveal its answer, including the 911 answer, and closes it again", () => {
    render(<FaqSection />);
    const emergency = faq.items.find((item) => item.answer.includes("911"));
    expect(emergency).toBeDefined();

    const trigger = screen.getByRole("button", { name: emergency!.question });
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const panel = screen.getByRole("region", { name: emergency!.question });
    expect(panel).toHaveTextContent(emergency!.answer);
    expect(panel).toHaveTextContent("911");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps only one item open at a time", () => {
    render(<FaqSection />);
    const [first, second] = faq.items.map((item) =>
      screen.getByRole("button", { name: item.question }),
    );
    fireEvent.click(first);
    fireEvent.click(second);
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(second).toHaveAttribute("aria-expanded", "true");
  });

  it("stays a Server Component, disables motion when reduced, and hardcodes no copy or colors", () => {
    expect(source).not.toMatch(/^["']use client["']/m);
    expect(source).toContain("motion-reduce:[&_[data-slot=accordion-content]]:animate-none");
    expect(source).not.toMatch(/#[0-9a-f]{3,8}\b|\[(?:#|rgb|hsl|oklch)/i);
    for (const item of faq.items) {
      expect(source).not.toContain(item.question);
    }
  });
});
