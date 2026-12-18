import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Plus_Jakarta_Sans: () => ({ className: "jakarta-class", variable: "jakarta-variable" }),
}));

const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");

function block(selector: RegExp): string {
  const match = selector.exec(css);
  if (!match) throw new Error(`block not found: ${selector}`);
  const start = css.indexOf("{", match.index) + 1;
  let depth = 1;
  let i = start;
  while (depth > 0 && i < css.length) {
    if (css[i] === "{") depth++;
    if (css[i] === "}") depth--;
    i++;
  }
  return css.slice(start, i - 1);
}

const root = block(/^:root\s*\{/m);
const themeInline = block(/@theme inline\s*\{/);

function token(name: string): string {
  const match = new RegExp(`--${name}:\\s*([^;]+);`).exec(root);
  if (!match) throw new Error(`token --${name} not defined in :root`);
  return match[1].trim();
}

function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("theme tokens (globals.css)", () => {
  it("uses #024860 as primary and white as primary-foreground", () => {
    expect(token("primary").toLowerCase()).toBe("#024860");
    expect(token("primary-foreground").toLowerCase()).toMatch(/^#(fff|ffffff)$/);
  });

  it.each([
    "background",
    "foreground",
    "primary-50",
    "primary-100",
    "primary-200",
    "accent",
    "accent-foreground",
    "accent-text",
    "muted",
    "muted-foreground",
    "ring",
  ])("defines --%s as a hex color", (name) => {
    expect(token(name)).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it.each([
    "background",
    "foreground",
    "primary",
    "primary-foreground",
    "primary-50",
    "primary-100",
    "primary-200",
    "accent",
    "accent-foreground",
    "accent-text",
    "muted",
    "muted-foreground",
    "ring",
  ])("maps --%s through @theme inline", (name) => {
    expect(themeInline).toContain(`--color-${name}: var(--${name});`);
  });

  it("primary tints get lighter from 200 to 50", () => {
    const l50 = luminance(token("primary-50"));
    const l100 = luminance(token("primary-100"));
    const l200 = luminance(token("primary-200"));
    expect(l50).toBeGreaterThan(l100);
    expect(l100).toBeGreaterThan(l200);
    expect(l200).toBeGreaterThan(luminance(token("primary")));
  });

  it("sets a radius between 12px and 16px", () => {
    const value = token("radius");
    const rem = /^([\d.]+)rem/.exec(value);
    const px = /^([\d.]+)px/.exec(value);
    const pixels = rem ? Number(rem[1]) * 16 : Number(px?.[1]);
    expect(pixels).toBeGreaterThanOrEqual(12);
    expect(pixels).toBeLessThanOrEqual(16);
    expect(themeInline).toContain("--radius-lg: var(--radius);");
  });
});

describe("color contrast (WCAG AA)", () => {
  const pairs: Array<[string, string, string, number]> = [
    ["primary-foreground on primary", "primary-foreground", "primary", 4.5],
    ["primary on background", "primary", "background", 4.5],
    ["primary on muted", "primary", "muted", 4.5],
    ["foreground on background", "foreground", "background", 4.5],
    ["foreground on muted", "foreground", "muted", 4.5],
    ["muted-foreground on muted", "muted-foreground", "muted", 4.5],
    ["accent-foreground on accent", "accent-foreground", "accent", 4.5],
    ["accent-text on background", "accent-text", "background", 4.5],
    ["secondary-foreground on secondary", "secondary-foreground", "secondary", 4.5],
    ["ring against background (non-text)", "ring", "background", 3],
  ];

  it.each(pairs)("%s passes", (_label, fg, bg, min) => {
    expect(contrast(token(fg), token(bg))).toBeGreaterThanOrEqual(min);
  });

  it("documents the contrast checks in a CSS comment", () => {
    const comment = /\/\*[\s\S]*?WCAG[\s\S]*?\*\//.exec(css)?.[0] ?? "";
    for (const text of [
      "primary-foreground #FFFFFF on primary #024860",
      "primary #024860 on background",
      "foreground #0F172A on muted",
      "accent-text",
    ]) {
      expect(comment).toContain(text);
    }
  });
});

describe("motion", () => {
  it("disables transitions and animations under prefers-reduced-motion: reduce", () => {
    const reduce = block(/@media \(prefers-reduced-motion: reduce\)\s*\{/);
    expect(reduce).toMatch(/animation-duration:\s*0\.01ms !important/);
    expect(reduce).toMatch(/transition-duration:\s*0\.01ms !important/);
    expect(reduce).toMatch(/scroll-behavior:\s*auto !important/);
  });

  it("enables smooth scroll only under prefers-reduced-motion: no-preference", () => {
    const noPreference = block(/@media \(prefers-reduced-motion: no-preference\)\s*\{/);
    expect(noPreference).toMatch(/html\s*\{\s*scroll-behavior:\s*smooth;/);
    const outside = css.replace(noPreference, "");
    expect(outside).not.toMatch(/scroll-behavior:\s*smooth/);
  });
});

describe("font", () => {
  it("loads Plus Jakarta Sans with next/font and applies it to body", async () => {
    const { default: RootLayout } = await import("@/app/layout");
    const html = RootLayout({ children: null }) as ReactElement<{
      className: string;
      children: ReactElement<{ className: string }>;
    }>;
    expect(html.props.className).toContain("jakarta-variable");
    expect(html.props.children.type).toBe("body");
    expect(html.props.children.props.className).toContain("font-sans");
    expect(themeInline).toMatch(/--font-sans:\s*var\(--font-jakarta\)/);
  });
});
