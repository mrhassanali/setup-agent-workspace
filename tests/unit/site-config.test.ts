import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_SITE_URL, resolveSiteUrl, sectionIds, siteConfig } from "@/config/site";

describe("siteConfig", () => {
  it("has platform-level name, description and contact email", () => {
    expect(siteConfig.name).toBe("Smart Healthcare");
    expect(siteConfig.description.length).toBeGreaterThan(20);
    expect(siteConfig.contactEmail).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
  });

  it("exports the shared section ids", () => {
    expect(Object.values(sectionIds).sort()).toEqual(
      [
        "care-categories",
        "faq",
        "features",
        "for-counties",
        "how-it-works",
        "request-demo",
        "stats",
        "testimonials",
      ].sort(),
    );
  });

  it("nav items point at known section ids", () => {
    const ids = Object.values(sectionIds) as string[];
    expect(siteConfig.nav.map((n) => n.label)).toEqual([
      "Features",
      "How It Works",
      "For Counties",
      "FAQ",
    ]);
    for (const item of [...siteConfig.nav, siteConfig.cta]) {
      expect(ids).toContain(item.sectionId);
      expect(item.href).toBe(`#${item.sectionId}`);
    }
    expect(siteConfig.cta.sectionId).toBe("request-demo");
  });

  it("references brand colors by token name, not hex", () => {
    for (const value of Object.values(siteConfig.brandColors)) {
      expect(value).not.toMatch(/#/);
    }
  });

  it("contains no county-specific values", () => {
    const source = readFileSync(join(process.cwd(), "src/config/site.ts"), "utf8");
    // Generic words ("counties", "For Counties") are fine; a named county is not.
    expect(source).not.toMatch(/\b[A-Z][a-z]+ County\b/);
  });
});

describe("resolveSiteUrl", () => {
  it("falls back to localhost when NEXT_PUBLIC_SITE_URL is unset or blank", () => {
    expect(resolveSiteUrl(undefined)).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("  ")).toBe(DEFAULT_SITE_URL);
    expect(DEFAULT_SITE_URL).toMatch(/^http:\/\/localhost/);
  });

  it("uses NEXT_PUBLIC_SITE_URL and strips trailing slashes", () => {
    expect(resolveSiteUrl("https://smart-healthcare.example/")).toBe(
      "https://smart-healthcare.example",
    );
  });
});
