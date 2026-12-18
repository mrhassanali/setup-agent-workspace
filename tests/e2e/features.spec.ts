import { expect, test } from "@playwright/test";

const COLUMNS: [number, number][] = [
  [360, 1],
  [390, 1],
  [768, 2],
  [1024, 3],
  [1440, 3],
];

for (const [width, columns] of COLUMNS) {
  test(`features grid shows ${columns} column(s) with no overflow at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const section = page.locator("#features");
    await section.scrollIntoViewIfNeeded();
    const cards = section.locator("[data-feature-card]");
    await expect(cards).toHaveCount(6);

    // Count distinct card x positions in the first row; poll so layout can settle.
    await expect
      .poll(async () => {
        const xs = await cards.evaluateAll((els) =>
          els.map((el) => Math.round(el.getBoundingClientRect().left)),
        );
        return new Set(xs).size;
      })
      .toBe(columns);

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);
  });
}

test("features cards do not move on hover with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const card = page.locator("#features [data-feature-card]").first();
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  await expect(card).toHaveCSS("translate", "none");
});
