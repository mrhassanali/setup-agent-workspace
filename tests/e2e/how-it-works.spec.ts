import { expect, test } from "@playwright/test";

const WIDTHS = [360, 390, 768, 1024, 1440];

for (const width of WIDTHS) {
  test(`how it works has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const section = page.locator("#how-it-works");
    await section.scrollIntoViewIfNeeded();
    await expect(section.locator("ol > li")).toHaveCount(4);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);
  });
}

test("steps form a horizontal timeline on lg and a vertical one on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const markers = page.locator("#how-it-works [data-testid='how-it-works-marker']");
  await markers.first().scrollIntoViewIfNeeded();

  await expect
    .poll(async () => {
      const boxes = await Promise.all((await markers.all()).map((m) => m.boundingBox()));
      const ys = boxes.map((b) => Math.round(b!.y));
      const xs = boxes.map((b) => b!.x);
      return new Set(ys).size === 1 && xs.every((x, i) => i === 0 || x > xs[i - 1]);
    })
    .toBe(true);
  await expect(page.getByTestId("how-it-works-connector-horizontal").first()).toBeVisible();
  await expect(page.getByTestId("how-it-works-connector-vertical").first()).toBeHidden();

  await page.setViewportSize({ width: 390, height: 900 });
  await expect
    .poll(async () => {
      const boxes = await Promise.all((await markers.all()).map((m) => m.boundingBox()));
      const xs = boxes.map((b) => Math.round(b!.x));
      const ys = boxes.map((b) => b!.y);
      return new Set(xs).size === 1 && ys.every((y, i) => i === 0 || y > ys[i - 1]);
    })
    .toBe(true);
  await expect(page.getByTestId("how-it-works-connector-vertical").first()).toBeVisible();
  await expect(page.getByTestId("how-it-works-connector-horizontal").first()).toBeHidden();
});

test("hero 'See How It Works' button scrolls to the section", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "See How It Works" }).first().click();
  await expect(page).toHaveURL(/#how-it-works$/);
  await expect(page.getByRole("heading", { level: 2, name: "How it works" })).toBeInViewport();
});
