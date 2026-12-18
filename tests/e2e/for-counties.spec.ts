import { expect, test } from "@playwright/test";

const WIDTHS = [360, 390, 768, 1024, 1440];

for (const width of WIDTHS) {
  test(`for counties section lays out without horizontal overflow at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#for-counties");
    const section = page.locator("section#for-counties");
    await expect(section).toBeVisible();
    await expect(section.getByRole("listitem")).toHaveCount(6);

    const text = section.getByRole("heading", { level: 2 });
    const visual = section.getByTestId("for-counties-visual");
    await visual.scrollIntoViewIfNeeded();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);

    const textBox = await text.boundingBox();
    const visualBox = await visual.boundingBox();
    expect(textBox).not.toBeNull();
    expect(visualBox).not.toBeNull();
    expect(visualBox!.x).toBeGreaterThanOrEqual(0);
    expect(visualBox!.x + visualBox!.width).toBeLessThanOrEqual(width);

    if (width >= 1024) {
      // Side by side: visual to the right of the text.
      expect(visualBox!.x).toBeGreaterThanOrEqual(textBox!.x + textBox!.width - 1);
    } else {
      // Stacked: visual below the text.
      expect(visualBox!.y).toBeGreaterThan(textBox!.y + textBox!.height);
    }
  });
}

test('"Talk to Our Team" navigates to the demo request section', async ({ page }) => {
  await page.goto("/");
  const cta = page.locator("section#for-counties").getByRole("link", { name: "Talk to Our Team" });
  await expect(cta).toHaveAttribute("href", "#request-demo");
  await cta.click();
  await expect(page).toHaveURL(/#request-demo$/);
  await expect(page.locator("section#request-demo")).toBeInViewport();
});
