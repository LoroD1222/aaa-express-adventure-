import { test, expect } from "@playwright/test";
import { viewports } from "../../lib/routes";

for (const viewport of [...viewports, { width: 881, height: 900 }, { width: 2048, height: 1080 }])
  test(
    "home, safari results and inquiry fit " + viewport.width + "×" + viewport.height,
    async ({ page }) => {
      await page.setViewportSize(viewport);
      for (const path of ["/", "/safaris", "/inquiry"]) {
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        expect(overflow, `${path} at ${viewport.width}px`).toBeLessThanOrEqual(1);
        const hero = page.locator("h1");
        await expect(hero).toBeVisible();
        const bound = await hero.boundingBox();
        expect(bound?.x).toBeGreaterThanOrEqual(0);
        expect(bound!.x + bound!.width).toBeLessThanOrEqual(viewport.width);
        for (const frame of await page.locator(".home-hero .hero-frame, .footer").all()) {
          const bounds = await frame.boundingBox();
          expect(bounds?.x).toBe(0);
          expect(bounds?.width).toBe(viewport.width);
          await expect(frame).toHaveCSS("border-radius", "0px");
        }
      }
    },
  );
