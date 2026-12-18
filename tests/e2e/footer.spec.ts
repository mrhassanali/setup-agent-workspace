import { expect, test } from "@playwright/test";
import { footer, privacy } from "../../src/content/landing";

const WIDTHS = [360, 390, 768, 1024, 1440];

for (const path of ["/", "/privacy"]) {
  for (const width of WIDTHS) {
    test(`footer on ${path} has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const contentinfo = page.getByRole("contentinfo");
      await contentinfo.scrollIntoViewIfNeeded();
      await expect(contentinfo.getByText(footer.emergencyNote)).toBeVisible();
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
    });
  }
}

test("footer Privacy link opens /privacy, which links back home", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Privacy" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(privacy.title);
  await expect(page).toHaveTitle(new RegExp(privacy.title));

  await page.getByRole("banner").getByRole("link", { name: privacy.backLink.label }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("#features")).toBeAttached();
});

test("footer section links work from /privacy", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/privacy");
  await page.getByRole("contentinfo").getByRole("link", { name: "FAQ" }).click();
  await expect(page).toHaveURL(/\/#faq$/);
  await expect(page.locator("#faq")).toBeInViewport();
});
