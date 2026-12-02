import { test, expect } from "@playwright/test";
import { allRoutes } from "../../lib/routes";
import { origin } from "../../lib/site";

test("sitemap publishes every canonical and robots allows discovery", async ({
  request,
}) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  for (const route of allRoutes)
    expect(xml).toContain("<loc>" + origin + route + "</loc>");
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap: " + origin + "/sitemap.xml");
  expect((await request.get("/missing-aaa-page")).status()).toBe(404);
  expect((await request.get("/book-now", { maxRedirects: 0 })).status()).toBe(
    308,
  );
});

for (const route of allRoutes)
  test(
    "canonical metadata and semantic headings " + route,
    async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page).toHaveTitle(/AAA Express Adventure/);
      expect(
        await page.locator('meta[name="description"]').getAttribute("content"),
      ).toBeTruthy();
      const canonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute("href");
      expect(new URL(canonical!).href).toBe(origin + route);
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
        "content",
        "summary_large_image",
      );
      const scripts = await page
        .locator('script[type="application/ld+json"]')
        .allTextContents();
      expect(
        scripts
          .map((s) => JSON.parse(s))
          .some((s) => s["@type"] === "TravelAgency"),
      ).toBe(true);
    },
  );
