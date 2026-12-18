import { expect, test } from "@playwright/test";

test.describe("SEO metadata", () => {
  test("home page has title, description, Open Graph, Twitter and icon tags", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/^Smart Healthcare: /);

    const meta = (selector: string) => page.locator(selector).first();
    await expect(meta('meta[name="description"]')).toHaveAttribute("content", /\S{10,}/);

    await expect(meta('meta[property="og:title"]')).toHaveAttribute("content", /^Smart Healthcare/);
    await expect(meta('meta[property="og:description"]')).toHaveAttribute("content", /\S/);
    await expect(meta('meta[property="og:site_name"]')).toHaveAttribute(
      "content",
      "Smart Healthcare",
    );
    await expect(meta('meta[property="og:type"]')).toHaveAttribute("content", "website");
    await expect(meta('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /^https?:\/\/.+\/opengraph-image/,
    );
    await expect(meta('meta[property="og:image:width"]')).toHaveAttribute("content", "1200");
    await expect(meta('meta[property="og:image:height"]')).toHaveAttribute("content", "630");

    await expect(meta('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(meta('meta[name="twitter:title"]')).toHaveAttribute(
      "content",
      /^Smart Healthcare/,
    );
    await expect(meta('meta[name="twitter:image"]')).toHaveAttribute(
      "content",
      /^https?:\/\/.+\/twitter-image/,
    );

    await expect(meta('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute(
      "href",
      /\/icon\.svg/,
    );
  });

  test("favicon and social images are served", async ({ page, request }) => {
    await page.goto("/");
    const paths = await Promise.all([
      page.locator('link[rel="icon"][type="image/svg+xml"]').first().getAttribute("href"),
      page.locator('meta[property="og:image"]').first().getAttribute("content"),
      page.locator('meta[name="twitter:image"]').first().getAttribute("content"),
    ]);
    for (const href of paths) {
      expect(href).toBeTruthy();
      // og:image is absolute (metadataBase); fetch its path from the server under test.
      const { pathname, search } = new URL(href!, "http://localhost");
      const response = await request.get(`${pathname}${search}`);
      expect(response.status(), pathname).toBe(200);
    }
  });
});

test.describe("robots.txt and sitemap.xml", () => {
  test("robots.txt allows all and references the sitemap", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.status()).toBe(200);
    const body = await response.text();
    expect(body).toMatch(/User-Agent: \*/i);
    expect(body).toMatch(/Allow: \/$/m);
    expect(body).toMatch(/Sitemap: https?:\/\/\S+\/sitemap\.xml/);
  });

  test("sitemap.xml lists / and /privacy", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    const locs = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (m) => new URL(m[1]).pathname,
    );
    expect(locs).toEqual(["/", "/privacy"]);
  });

  test("/ returns 200", async ({ request }) => {
    expect((await request.get("/")).status()).toBe(200);
  });

  test("/privacy returns 200", async ({ request }) => {
    const response = await request.get("/privacy");
    // FIXME(#15): /privacy is built by ticket #15 (footer + privacy page) in parallel.
    // Until it is merged into the epic branch the route 404s here, so this check is
    // marked fixme instead of failing. Once #15 lands it runs and must return 200.
    test.fixme(response.status() === 404, "/privacy is added by #15; not merged yet");
    expect(response.status()).toBe(200);
  });
});
