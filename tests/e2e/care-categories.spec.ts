import { expect, test } from "@playwright/test";

const WIDTHS = [360, 390, 768, 1024, 1440];

/** Number of distinct tile columns, from the tiles' left edges. */
async function columnCount(page: import("@playwright/test").Page) {
  return page.getByTestId("care-category").evaluateAll((tiles) => {
    const lefts = new Set(tiles.map((t) => Math.round(t.getBoundingClientRect().left)));
    return lefts.size;
  });
}

for (const width of WIDTHS) {
  test(`care categories have no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#care-categories");
    const section = page.locator("section#care-categories");
    const tiles = section.getByTestId("care-category");
    await expect(tiles).toHaveCount(7);
    await tiles.last().scrollIntoViewIfNeeded();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);

    for (const tile of await tiles.all()) {
      const box = await tile.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    }

    const cols = await columnCount(page);
    if (width < 640) expect(cols).toBe(1);
    else if (width < 1024) expect(cols).toBe(2);
    else expect(cols).toBe(4);
  });
}

test("care category tiles are not reachable with the keyboard", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("section#care-categories");
  await expect(section.getByRole("link")).toHaveCount(0);
  await expect(section.getByRole("button")).toHaveCount(0);
  const focusableInside = await section.evaluate(
    (el) =>
      el.querySelectorAll(
        'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ).length,
  );
  expect(focusableInside).toBe(0);
});
