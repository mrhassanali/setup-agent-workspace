import { expect, test, type Page, type Request } from "@playwright/test";
import { demoRequest } from "../../src/content/landing";

const WIDTHS = [360, 390, 768, 1024, 1440];
const { fields, errors, roleOptions } = demoRequest;

function controls(page: Page) {
  const section = page.locator("#request-demo");
  return {
    section,
    form: section.getByRole("form", { name: demoRequest.heading }),
    fullName: section.getByLabel(fields.fullName.label),
    workEmail: section.getByLabel(fields.workEmail.label),
    organization: section.getByLabel(fields.organization.label),
    role: section.getByRole("combobox", { name: fields.role.label }),
    message: section.getByLabel(new RegExp(`^${fields.message.label}`)),
    submit: section.getByRole("button", { name: demoRequest.submitLabel }),
  };
}

/** Records every request the page sends from now on. */
function recordRequests(page: Page) {
  const requests: Request[] = [];
  page.on("request", (request) => requests.push(request));
  return requests;
}

for (const width of WIDTHS) {
  test(`demo form has no horizontal overflow at ${width}px, including with errors`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const c = controls(page);
    await c.submit.scrollIntoViewIfNeeded();
    await c.submit.click();
    await expect(c.section.getByText(errors.roleRequired)).toBeVisible();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);
  });
}

test("section is dark teal with the heading and text from landing.ts", async ({ page }) => {
  await page.goto("/");
  const c = controls(page);
  await expect(c.section).toHaveAttribute("data-variant", "primary");
  await expect(
    c.section.getByRole("heading", { level: 2, name: demoRequest.heading }),
  ).toBeVisible();
  await expect(c.section.getByText(demoRequest.text)).toBeVisible();
  for (const name of ["fullName", "workEmail", "organization", "message"] as const) {
    await expect(c.section.locator("label", { hasText: fields[name].label })).toBeVisible();
  }
  await expect(c.section.locator("label", { hasText: fields.role.label })).toBeVisible();
});

test("empty submit shows linked errors, focuses the first invalid field and sends nothing", async ({
  page,
}) => {
  await page.goto("/");
  const c = controls(page);
  await c.submit.scrollIntoViewIfNeeded();
  const requests = recordRequests(page);
  await c.submit.click();

  const required = [
    [c.fullName, errors.fullNameRequired],
    [c.workEmail, errors.workEmailRequired],
    [c.organization, errors.organizationRequired],
    [c.role, errors.roleRequired],
  ] as const;
  for (const [control, message] of required) {
    await expect(control).toHaveAttribute("aria-invalid", "true");
    await expect(control).toHaveAccessibleDescription(message);
  }
  await expect(c.message).toHaveAttribute("aria-invalid", "false");
  await expect(c.fullName).toBeFocused();
  expect(requests.filter((r) => r.method() !== "GET")).toEqual([]);
});

test("an invalid email shows the email error", async ({ page }) => {
  await page.goto("/");
  const c = controls(page);
  await c.fullName.fill("Alex Example");
  await c.workEmail.fill("not-an-email");
  await c.submit.click();
  await expect(c.workEmail).toHaveAttribute("aria-invalid", "true");
  await expect(c.workEmail).toHaveAccessibleDescription(errors.workEmailInvalid);
  await expect(c.workEmail).toBeFocused();
  await expect(c.fullName).toHaveAttribute("aria-invalid", "false");
});

test("a valid submit shows a success toast, resets the form and makes no network request", async ({
  page,
}) => {
  await page.goto("/");
  const c = controls(page);
  await c.fullName.fill("Alex Example");
  await c.workEmail.fill("alex@example.org");
  await c.organization.fill("Example Health");
  await c.role.click();
  await page.getByRole("option", { name: roleOptions[0].label }).click();
  await expect(c.role).toHaveText(roleOptions[0].label);
  await c.message.fill("We would like a short walkthrough.");

  const url = page.url();
  const requests = recordRequests(page);
  await c.submit.click();

  await expect(page.getByText(demoRequest.success.title)).toBeVisible();
  await expect(page.getByText(demoRequest.success.description)).toBeVisible();
  await expect(c.fullName).toHaveValue("");
  await expect(c.workEmail).toHaveValue("");
  await expect(c.organization).toHaveValue("");
  await expect(c.message).toHaveValue("");
  await expect(c.role).toHaveText(fields.role.placeholder!);
  await expect(c.fullName).toHaveAttribute("aria-invalid", "false");

  // Nothing is sent: no fetch/XHR, no form post, no navigation.
  expect(
    requests
      .filter((r) => r.method() !== "GET" || ["fetch", "xhr"].includes(r.resourceType()))
      .map((r) => `${r.method()} ${r.url()}`),
  ).toEqual([]);
  expect(requests.filter((r) => r.isNavigationRequest())).toEqual([]);
  expect(page.url()).toBe(url);
});

test("the role select works with the keyboard", async ({ page }) => {
  await page.goto("/");
  const c = controls(page);
  await c.role.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(c.role).not.toHaveText(fields.role.placeholder!);
  await expect(c.role).toBeFocused();
});
