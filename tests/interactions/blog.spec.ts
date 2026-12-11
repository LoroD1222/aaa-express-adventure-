import { test, expect } from "@playwright/test";
import archive from "../../lib/blog-archive.json" with { type: "json" };

test("the WordPress archive and each old article open their matching new pages", async ({ page, request }) => {
  const index = await request.get("/category/blog", { maxRedirects: 0 });
  expect(index.status()).toBe(308);
  expect(index.headers().location).toBe("/blog");
  await page.goto("/blog");
  await expect(page.getByRole("heading", { name: "Tanzania travel blog" })).toBeVisible();
  for (const post of archive) {
    const slug = post.slug.current;
    const legacy = await request.get("/"+slug, { maxRedirects: 0 });
    expect(legacy.status()).toBe(308);
    expect(legacy.headers().location).toBe("/blog/"+slug);
    await page.goto("/blog/"+slug);
    await expect(page.getByRole("heading", { name: post.title, level: 1 })).toBeVisible();
    await expect(page.locator(".journal-body table")).toHaveCount(post.body.filter(b => b._type==="blogTable").length);
    await expect(page.locator(".journal-body figure")).toHaveCount(post.body.filter(b => b._type==="tripImage").length);
    await expect(page.getByRole("heading", { name: "Frequently Asked Questions" })).toBeVisible();
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", post.description);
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
      await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
      const cards = page.locator(".journal-card");
      await expect(cards.first()).toBeVisible();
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
