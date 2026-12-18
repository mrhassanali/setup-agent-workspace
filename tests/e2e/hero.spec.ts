import { expect, test } from "@playwright/test";

const WIDTHS = [360, 390, 768, 1024, 1440];

for (const width of WIDTHS) {
  test(`hero has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toBeVisible();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);

    const mockup = page.getByTestId("hero-mockup");
    const box = await mockup.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
  });
}

test("hero mockup sits right of the text on desktop and below it on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const h1 = page.getByRole("heading", { level: 1 });
  const mockup = page.getByTestId("hero-mockup");
  await expect(h1).toBeVisible();
  await expect(mockup).toBeVisible();

  // Layout can settle a frame after load or a resize, so poll the boxes instead of
  // reading them once.
  const layout = async () => {
    const text = await h1.boundingBox();
    const mock = await mockup.boundingBox();
    if (!text || !mock) return null;
    return {
      mockRightOfText: mock.x > text.x + text.width - 1,
      mockBelowText: mock.y > text.y + text.height,
    };
  };

  await expect.poll(async () => (await layout())?.mockRightOfText).toBe(true);

  await page.setViewportSize({ width: 360, height: 900 });
  await expect.poll(async () => (await layout())?.mockBelowText).toBe(true);
});

test("hero CTAs link to the demo form and how-it-works sections", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator("main > section").first();
  await expect(hero.getByRole("link", { name: "Request a Demo" })).toHaveAttribute(
    "href",
    "#request-demo",
  );
  await expect(hero.getByRole("link", { name: "See How It Works" })).toHaveAttribute(
    "href",
    "#how-it-works",
  );
});
