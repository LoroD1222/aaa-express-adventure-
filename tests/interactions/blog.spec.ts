import { test, expect } from "@playwright/test";
import archive from "../../lib/blog-archive.json" with { type: "json" };

test("the original WordPress URLs redirect to their blog routes", async ({ request }) => {
  const index = await request.get("/category/blog", { maxRedirects: 0 });
  expect(index.status()).toBe(308);
  expect(index.headers().location).toBe("/blog");
  for (const { slug } of archive) {
    const legacy = await request.get("/" + slug.current, { maxRedirects: 0 });
    expect(legacy.status()).toBe(308);
    expect(legacy.headers().location).toBe("/blog/" + slug.current);
  }
});

test("listed articles open with matching headings, canonical URLs and sitemap entries", async ({ page, request }) => {
  await page.goto("/blog");
  const cards = page.locator(".journal-card");
  const empty = page.getByText("New travel guides will appear here as they’re published.");
  await expect(cards.first().or(empty)).toBeVisible();
  const articles = await cards.evaluateAll(links => links.map(link => ({
    path: link.getAttribute("href")!,
    title: link.querySelector("h2")!.textContent!,
  })));
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const { path, title } of articles) {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page.locator(".journal-body")).toBeVisible();
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(new URL(canonical!).pathname).toBe(path);
    expect(sitemap).toContain("<loc>" + canonical + "</loc>");
  }
  expect((await request.get("/blog/no-such-aaa-article")).status()).toBe(404);
});

for (const width of [390, 1362]) {
  test(`blog thumbnails stay inside their cards at ${width}px after navigation and reload`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/join-group");
    if (width === 390) await page.getByRole("button", { name: "Open navigation" }).click();
    await page.getByRole("navigation").getByRole("link", { name: "Blog", exact: true }).filter({ visible: true }).click();

    for (const reload of [false, true]) {
      if (reload) {
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
        await page.reload();
      }
      await expect(page.locator(".journal-index").getByRole("heading", { level: 1 })).toBeInViewport();
      const cards = page.locator(".journal-card");
      const empty = page.getByText("New travel guides will appear here as they’re published.");
      await expect(cards.first().or(empty)).toBeVisible();
      for (const card of await cards.all()) {
        const frame = card.locator(".journal-thumb");
        const photo = frame.getByRole("img");
        await photo.scrollIntoViewIfNeeded();
        await expect.poll(() => photo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
        const bounds = await frame.boundingBox();
        expect(bounds).toBeTruthy();
        expect(await photo.boundingBox()).toEqual(bounds);
        expect(bounds!.width).toBeLessThan(width);
        await expect(card.getByRole("heading")).toBeVisible();
      }
    }
  });
}
