import { expect, test } from "@playwright/test";

const WIDTHS = [360, 390, 768, 1024, 1440];

for (const width of WIDTHS) {
  test(`testimonials have no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#testimonials");
    const section = page.locator("section#testimonials");
    const cards = section.getByTestId("testimonial");
    await expect(cards).toHaveCount(3);
    await cards.last().scrollIntoViewIfNeeded();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);

    for (const card of await cards.all()) {
      const box = await card.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      await expect(card.getByText("Placeholder", { exact: true })).toBeVisible();
    }

    const cols = await cards.evaluateAll(
      (els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().left))).size,
    );
    expect(cols).toBe(width < 768 ? 1 : 3);
  });
}
