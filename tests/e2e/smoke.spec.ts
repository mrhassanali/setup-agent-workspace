import { expect, test } from "@playwright/test";

test("home page loads", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toBeVisible();

  // Tailwind v4 utilities are compiled: the hero h1's `lg:text-6xl` is 60px at the
  // Desktop Chrome width (1280px); an unstyled h1 is 32px.
  await expect(heading).toHaveCSS("font-size", "60px");
  // `flex` on the navbar's <nav> confirms layout utilities are applied.
  await expect(page.locator("header > nav")).toHaveCSS("display", "flex");
});
