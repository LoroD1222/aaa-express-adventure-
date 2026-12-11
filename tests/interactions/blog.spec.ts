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
