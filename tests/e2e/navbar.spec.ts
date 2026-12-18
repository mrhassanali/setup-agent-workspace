import { expect, test, type Page } from "@playwright/test";

const NAV_LABELS = ["Features", "How It Works", "For Counties", "FAQ"];

function header(page: Page) {
  return page.locator("header").first();
}

test.describe("navbar (desktop)", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("is sticky and switches to a solid style with a shadow after scrolling", async ({
    page,
  }) => {
    await page.goto("/");
    const bar = header(page);
    await expect(bar).toHaveAttribute("data-scrolled", "false");
    await expect(bar).toHaveCSS("position", "sticky");
    const topBefore = await bar.evaluate((el) => getComputedStyle(el).boxShadow);

    await page.mouse.wheel(0, 1200);
    await expect(bar).toHaveAttribute("data-scrolled", "true");
    await expect(bar).toBeInViewport();
    const box = await bar.boundingBox();
    expect(box!.y).toBe(0);
    await expect
      .poll(() => bar.evaluate((el) => getComputedStyle(el).boxShadow))
      .not.toBe(topBefore);
    await expect
      .poll(() => bar.evaluate((el) => getComputedStyle(el).backgroundColor))
      .not.toBe("rgba(0, 0, 0, 0)");

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(bar).toHaveAttribute("data-scrolled", "false");
  });

  test("shows logo, links and the Request a Demo button", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("img", { name: "Smart Healthcare" })).toBeVisible();
    for (const label of NAV_LABELS) {
      await expect(nav.getByRole("link", { name: label })).toBeVisible();
    }
    const cta = nav.getByRole("link", { name: "Request a Demo" });
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute("href", "#request-demo");
    await expect(page.getByRole("button", { name: "Open menu" })).toBeHidden();
  });

  test("clicking a link updates the hash and brings the section into view below the bar", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "FAQ" }).click();
    await expect(page).toHaveURL(/#faq$/);
    const heading = page.locator("#faq").getByRole("heading", { level: 2 });
    await expect(heading).toBeInViewport();
    // The heading is not hidden under the sticky navbar.
    await expect
      .poll(async () => {
        const barBox = await header(page).boundingBox();
        const headingBox = await heading.boundingBox();
        return headingBox!.y >= barBox!.y + barBox!.height - 1;
      })
      .toBe(true);
  });
});

test.describe("navbar (mobile, 390px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("menu opens, navigates and closes", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("link", { name: "Features" })).toBeHidden();

    const trigger = page.getByRole("button", { name: "Open menu" });
    await expect(trigger).toBeVisible();
    const triggerBox = await trigger.boundingBox();
    expect(triggerBox!.width).toBeGreaterThanOrEqual(44);
    expect(triggerBox!.height).toBeGreaterThanOrEqual(44);

    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    for (const label of [...NAV_LABELS, "Request a Demo"]) {
      const link = dialog.getByRole("link", { name: label });
      await expect(link).toBeVisible();
      const box = await link.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.width).toBeGreaterThanOrEqual(44);
    }

    await dialog.getByRole("link", { name: "For Counties" }).tap();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#for-counties$/);
    await expect(page.locator("#for-counties").getByRole("heading", { level: 2 })).toBeInViewport();
  });

  test("Escape closes the menu and returns focus to the trigger", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Open menu" });
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const close = dialog.getByRole("button", { name: "Close menu" });
    const closeBox = await close.boundingBox();
    expect(closeBox!.width).toBeGreaterThanOrEqual(44);
    expect(closeBox!.height).toBeGreaterThanOrEqual(44);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("has no horizontal scroll", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
