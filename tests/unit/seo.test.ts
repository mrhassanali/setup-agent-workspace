import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { metadata } from "@/app/layout";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { ogThemeColors, ogThemeTokenNames } from "@/config/og-theme";
import { siteConfig } from "@/config/site";
import { hero } from "@/content/landing";

vi.mock("next/font/google", () => ({
  Plus_Jakarta_Sans: () => ({ className: "jakarta-class", variable: "jakarta-variable" }),
}));

const expectedTitle = `${siteConfig.name}: ${hero.headline}`;

describe("root layout metadata", () => {
  it("uses siteConfig.url as metadataBase", () => {
    expect(metadata.metadataBase).toBeInstanceOf(URL);
    expect(metadata.metadataBase?.toString()).toBe(new URL(siteConfig.url).toString());
  });

  it("takes title and description from site config and landing content", () => {
    expect(metadata.title).toEqual({
      default: expectedTitle,
      template: `%s | ${siteConfig.name}`,
    });
    expect(metadata.description).toBe(siteConfig.description);
  });

  it("has Open Graph tags", () => {
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      siteName: siteConfig.name,
      title: expectedTitle,
      description: siteConfig.description,
    });
  });

  it("uses a summary_large_image Twitter card", () => {
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: expectedTitle,
      description: siteConfig.description,
    });
  });
});

describe("robots.txt", () => {
  it("allows all crawlers and references the sitemap", () => {
    const result = robots();
    expect(result.rules).toEqual({ userAgent: "*", allow: "/" });
    expect(result.sitemap).toBe(`${siteConfig.url}/sitemap.xml`);
  });
});

describe("sitemap.xml", () => {
  it("lists / and /privacy as absolute URLs", () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([
      `${siteConfig.url}/`,
      `${siteConfig.url}/privacy`,
    ]);
  });
});

describe("favicon", () => {
  it("is an original SVG mark using the theme colors", () => {
    const svg = readFileSync(join(process.cwd(), "src/app/icon.svg"), "utf8");
    expect(svg).toMatch(/^<svg[^>]+viewBox="0 0 40 40"/);
    expect(svg.toLowerCase()).toContain(ogThemeColors.primary);
  });
});

describe("social image colors", () => {
  const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
  const root = /^:root\s*\{([^}]*)\}/m.exec(css)?.[1] ?? "";

  it.each(Object.entries(ogThemeTokenNames))("%s matches --%s in globals.css", (key, token) => {
    const match = new RegExp(`--${token}:\\s*([^;]+);`).exec(root);
    expect(match, `--${token} not found in :root`).not.toBeNull();
    expect(match![1].trim().toLowerCase()).toBe(
      ogThemeColors[key as keyof typeof ogThemeColors].toLowerCase(),
    );
  });
});
