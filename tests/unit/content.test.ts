import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as landing from "@/content/landing";
import {
  careCategories,
  demoRequest,
  faq,
  features,
  footer,
  forCounties,
  hero,
  howItWorks,
  iconNames,
  privacy,
  stats,
  testimonials,
} from "@/content/landing";

const sourcePath = resolve(process.cwd(), "src/content/landing.ts");
const source = readFileSync(sourcePath, "utf8");

/** Collect every string value reachable from a value. */
function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") {
    out.push(value);
  } else if (Array.isArray(value)) {
    value.forEach((item) => collectStrings(item, out));
  } else if (value && typeof value === "object") {
    Object.values(value).forEach((item) => collectStrings(item, out));
  }
  return out;
}

describe("landing content", () => {
  it("has the required hero copy and CTA targets", () => {
    expect(hero.headline).toBeTruthy();
    expect(hero.subheadline).toBeTruthy();
    expect(hero.trustLine).toBeTruthy();
    expect(hero.primaryCta.href).toBe("#request-demo");
    expect(hero.secondaryCta.href).toBe("#how-it-works");
  });

  it("has the required item counts", () => {
    expect(stats.items).toHaveLength(4);
    expect(features.items).toHaveLength(6);
    expect(howItWorks.steps).toHaveLength(4);
    expect(careCategories.items).toHaveLength(7);
    expect(forCounties.benefits.length).toBeGreaterThanOrEqual(5);
    expect(forCounties.benefits.length).toBeLessThanOrEqual(6);
    expect(testimonials.items).toHaveLength(3);
    expect(faq.items).toHaveLength(6);
  });

  it("includes the 911 emergency answer in the FAQ", () => {
    expect(faq.items.some((item) => item.answer.includes("911"))).toBe(true);
  });

  it("flags every stat as a placeholder with a TODO", () => {
    for (const stat of stats.items) {
      expect(stat.placeholder).toBe(true);
    }
    expect(source).toContain("// TODO: replace with real figures");
  });

  it("flags every testimonial as a placeholder with placeholder wording and a TODO", () => {
    for (const item of testimonials.items) {
      expect(item.placeholder).toBe(true);
      expect(item.quote.toLowerCase()).toContain("placeholder");
      expect(item.name.toLowerCase()).toContain("placeholder");
    }
    expect(source).toContain("// TODO: replace with real, approved testimonials");
  });

  it("references only allowed icon names", () => {
    const allowed = new Set<string>(iconNames);
    const used = [
      ...features.items.map((item) => item.icon),
      ...howItWorks.steps.map((step) => step.icon),
      ...careCategories.items.map((item) => item.icon),
      forCounties.benefitIcon,
    ];
    for (const icon of used) {
      expect(allowed.has(icon)).toBe(true);
    }
  });

  it("has the demo request heading, text, role options, labels, errors and success message", () => {
    expect(demoRequest.heading).toBeTruthy();
    expect(demoRequest.text).toBeTruthy();
    expect(demoRequest.roleOptions.map((option) => option.label)).toEqual([
      "County health department",
      "County IT / administration",
      "Hospital or health system",
      "Community organization",
      "Other",
    ]);
    for (const field of Object.values(demoRequest.fields)) {
      expect(field.label).toBeTruthy();
    }
    for (const message of Object.values(demoRequest.errors)) {
      expect(message).toBeTruthy();
    }
    expect(demoRequest.success.title).toBeTruthy();
  });

  it("has footer columns, links and the emergency note", () => {
    expect(footer.description).toBeTruthy();
    expect(footer.columns.map((column) => column.title)).toEqual(["Product", "Company", "Legal"]);
    const links = footer.columns.flatMap((column) => column.links);
    const byLabel = Object.fromEntries(links.map((link) => [link.label, link]));
    expect(byLabel.Privacy.href).toBe("/privacy");
    expect(byLabel.Terms.href).toBe("/terms");
    expect(byLabel.About.href).toBe("#for-counties");
    expect(byLabel.Contact.contactEmail).toBe(true);
    expect(footer.emergencyNote).toBe(
      "In an emergency, call 911. For a mental health crisis, call or text 988.",
    );
  });

  it("has privacy page text", () => {
    expect(privacy.title).toBeTruthy();
    expect(privacy.intro).toBeTruthy();
    expect(privacy.sections.length).toBeGreaterThan(0);
  });

  it("contains no specific county names or phone numbers", () => {
    const strings = collectStrings(landing);
    for (const text of strings) {
      // "<Name> County" would be a specific county.
      expect(text).not.toMatch(/\b[A-Z][a-z]+ County\b/);
      expect(text).not.toMatch(/\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/);
    }
  });
});
