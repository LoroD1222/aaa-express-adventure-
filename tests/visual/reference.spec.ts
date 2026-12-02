import { test, expect } from "@playwright/test";
import { figmaRoutes } from "../../lib/routes";

for (const { route } of figmaRoutes)
  test("renders the reference page " + route, async ({ page }) => {
    await page.goto(route);
    await page.evaluate(async () => {
      await document.fonts.ready;
      document.querySelectorAll("img").forEach((img) => {
        img.loading = "eager";
      });
      await Promise.all(
        [...document.images].map((img) => img.decode().catch(() => undefined)),
      );
    });
    await expect(page.locator('[data-section="hero"]')).toBeVisible();
    await expect(page.locator('[data-section="footer"]')).toBeVisible();
    expect(
      await page.evaluate(() =>
        [...document.images]
          .filter((img) => img.offsetWidth > 0 && !img.naturalWidth)
          .map((img) => img.src),
      ),
    ).toEqual([]);
  });
