import { expect, test, type Page } from "@playwright/test";
import { faq } from "../../src/content/landing";

const WIDTHS = [360, 390, 768, 1024, 1440];

function trigger(page: Page, question: string) {
  return page.locator("#faq").getByRole("button", { name: question });
}

for (const width of WIDTHS) {
  test(`faq has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const section = page.locator("#faq");
    await section.scrollIntoViewIfNeeded();
    await expect(section.getByTestId("faq-item")).toHaveCount(6);
    // Open the longest answer too, so the expanded state is checked as well.
    await trigger(page, faq.items[5].question).click();
    await expect(trigger(page, faq.items[5].question)).toHaveAttribute("aria-expanded", "true");
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);
  });
}

test("items open and close by mouse click and aria-expanded updates", async ({ page }) => {
  await page.goto("/");
  const first = trigger(page, faq.items[0].question);
  const second = trigger(page, faq.items[1].question);
  await first.scrollIntoViewIfNeeded();

  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByText(faq.items[0].answer)).toBeHidden();

  await first.click();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(faq.items[0].answer)).toBeVisible();

  // Single mode: opening another item closes the first.
  await second.click();
  await expect(second).toHaveAttribute("aria-expanded", "true");
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByText(faq.items[0].answer)).toBeHidden();

  await second.click();
  await expect(second).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByText(faq.items[1].answer)).toBeHidden();
});

test("items open and close by keyboard (Tab, Enter, Space) and the 911 answer is shown", async ({
  page,
}) => {
  await page.goto("/");
  const firstTrigger = trigger(page, faq.items[0].question);
  const secondTrigger = trigger(page, faq.items[1].question);
  await firstTrigger.scrollIntoViewIfNeeded();

  // Start keyboard navigation at the section heading (made focusable for the
  // test only), then Tab into the accordion: the first trigger is next.
  await page.locator("#faq-heading").evaluate((el) => {
    el.setAttribute("tabindex", "-1");
    (el as HTMLElement).focus();
  });
  await page.keyboard.press("Tab");
  await expect(firstTrigger).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(firstTrigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(faq.items[0].answer)).toBeVisible();

  await page.keyboard.press("Enter");
  await expect(firstTrigger).toHaveAttribute("aria-expanded", "false");

  await page.keyboard.press("Tab");
  await expect(secondTrigger).toBeFocused();
  await page.keyboard.press("Space");
  await expect(secondTrigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Space");
  await expect(secondTrigger).toHaveAttribute("aria-expanded", "false");

  const emergency = faq.items.find((item) => item.answer.includes("911"))!;
  const emergencyTrigger = trigger(page, emergency.question);
  await emergencyTrigger.focus();
  await page.keyboard.press("Space");
  await expect(emergencyTrigger).toHaveAttribute("aria-expanded", "true");
  const panel = page.locator("#faq").getByRole("region", { name: emergency.question });
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("call 911");
});

test("accordion animation is off under prefers-reduced-motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const first = trigger(page, faq.items[0].question);
  await first.scrollIntoViewIfNeeded();
  await first.click();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  const content = page.locator("#faq [data-slot='accordion-content']").first();
  await expect(content).toBeVisible();
  await expect
    .poll(() => content.evaluate((el) => getComputedStyle(el).animationName))
    .toBe("none");
});
