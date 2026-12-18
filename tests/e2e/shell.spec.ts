import { expect, test } from "@playwright/test";

const MAIN_SECTION_IDS = [
  null, // hero (no nav anchor)
  "stats",
  "features",
  "how-it-works",
  "care-categories",
  "for-counties",
  "testimonials",
  "faq",
  "request-demo",
];

test.describe("page shell", () => {
  test("renders header > nav, main with 9 sections in order, and footer", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("header > nav")).toBeVisible();
    const main = page.locator("main#main-content");
    await expect(main).toHaveCount(1);

    const sections = main.locator(":scope > section");
    await expect(sections).toHaveCount(9);
    const ids = await sections.evaluateAll((els) => els.map((el) => el.getAttribute("id")));
    expect(ids).toEqual(MAIN_SECTION_IDS);
    await expect(sections.first().getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

    await expect(page.locator("footer")).toBeVisible();
    const order = await page.evaluate(() =>
      Array.from(document.querySelectorAll("header, main, footer")).map((el) => el.tagName),
    );
    expect(order).toEqual(["HEADER", "MAIN", "FOOTER"]);
  });

  test("anchored sections clear the top with scroll-margin-top", async ({ page }) => {
    await page.goto("/");
    const margin = await page
      .locator("#features")
      .evaluate((el) => parseFloat(getComputedStyle(el).scrollMarginTop));
    expect(margin).toBeGreaterThan(0);
  });

  test("section variants use theme tokens", async ({ page }) => {
    await page.goto("/");
    const primaryBg = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.backgroundColor = "var(--primary)";
      document.body.appendChild(probe);
      const value = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return value;
    });
    await expect(page.locator("#request-demo")).toHaveCSS("background-color", primaryBg);
  });

  test("skip link is first focusable, visible on focus and moves focus to main", async ({
    page,
  }) => {
    await page.goto("/");
    const skip = page.getByRole("link", { name: "Skip to content" });

    const before = await skip.boundingBox();
    expect(before === null || before.width <= 1 || before.height <= 1).toBe(true);

    await page.keyboard.press("Tab");
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    const box = await skip.boundingBox();
    expect(box!.width).toBeGreaterThan(20);
    expect(box!.height).toBeGreaterThan(20);

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main-content$/);
    await expect(page.locator("main#main-content")).toBeFocused();
  });

  test("logo is served from /logo.svg with alt text", async ({ page }) => {
    await page.goto("/");
    const logo = page.locator("header").getByRole("img", { name: "Smart Healthcare" });
    await expect(logo).toBeVisible();
    expect(await logo.getAttribute("src")).toContain("logo.svg");
    const loaded = await logo.evaluate(
      (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
    );
    expect(loaded).toBe(true);
  });

  test("Sonner Toaster is mounted once", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('section[aria-label^="Notifications"]')).toHaveCount(1);
  });
});
