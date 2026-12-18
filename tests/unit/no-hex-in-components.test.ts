import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
// A "#" not preceded by a word char or "&" (HTML entities like &#123;), then 3, 4, 6 or 8 hex digits.
const HEX_COLOR = /(?<![\w&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g;

function walk(dir: string): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries.flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function findHexColors(source: string): string[] {
  return source.match(HEX_COLOR) ?? [];
}

const files = [
  ...walk(join(ROOT, "src/components")).filter((f) => /\.(tsx?|jsx?|css)$/.test(f)),
  ...walk(join(ROOT, "src/app")).filter((f) => f.endsWith(".tsx")),
];

describe("hex color detector", () => {
  it.each(["#024860", "#fff", "#FFFFFF", "#14b8a680", "bg-[#abc]", "color: '#0f766e'"])(
    "flags %s",
    (sample) => {
      expect(findHexColors(sample)).not.toHaveLength(0);
    },
  );

  it.each([
    "#features",
    "#faq",
    "#request-demo",
    "#how-it-works",
    "&#123;",
    "#main-content",
    "#add-on",
  ])("ignores %s", (sample) => {
    expect(findHexColors(sample)).toHaveLength(0);
  });
});

describe("no hex color literals in components or app TSX", () => {
  it("scans at least the shadcn components and the root layout", () => {
    const rel = files.map((f) => relative(ROOT, f));
    expect(rel).toContain(join("src", "components", "ui", "button.tsx"));
    expect(rel).toContain(join("src", "app", "layout.tsx"));
  });

  it.each(files.map((f) => [relative(ROOT, f), f]))("%s has no hex colors", (_rel, file) => {
    expect(findHexColors(readFileSync(file, "utf8"))).toEqual([]);
  });
});
