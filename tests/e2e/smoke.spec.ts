import { expect, test } from "@playwright/test";

test("home page loads", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toBeVisible();

  // Tailwind v4 utilities are compiled: `text-3xl` is 30px (an unstyled h1 is 32px).
  await expect(heading).toHaveCSS("font-size", "30px");
  // `flex` on <main> confirms layout utilities are applied.
  await expect(page.locator("main")).toHaveCSS("display", "flex");
});
