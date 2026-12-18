import { expect, test } from "@playwright/test";

test("body uses Plus Jakarta Sans from next/font", async ({ page }) => {
  await page.goto("/");
  const fontFamily = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(fontFamily).toMatch(/Plus Jakarta Sans/i);
});

test("smooth scroll is on when motion is allowed", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "smooth");
});

test("reduced motion disables smooth scroll, transitions and animations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  const durations = await page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.transition = "opacity 2s";
    probe.style.animation = "spin 2s infinite";
    document.body.appendChild(probe);
    const style = getComputedStyle(probe);
    return { transition: style.transitionDuration, animation: style.animationDuration };
  });
  expect(parseFloat(durations.transition)).toBeLessThan(0.01);
  expect(parseFloat(durations.animation)).toBeLessThan(0.01);
});
