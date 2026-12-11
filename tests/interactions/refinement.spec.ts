import { expect, test } from "@playwright/test";
import { figmaRoutes } from "../../lib/routes";

test("home hero controls stay clear of each other across responsive widths", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const hero = page.locator(".home-hero");
  for (const width of [320, 375, 390, 430, 660, 661, 700, 768, 880, 1024, 1199, 1200, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 720 });
    const { actionBottom, panel, reviews, arrowTop } = await hero.evaluate((section) => {
      const box = (selector: string) => section.querySelector(selector)!.getBoundingClientRect();
      return {
        actionBottom: box(".home-hero-copy .actions").bottom,
        panel: box(".migration").toJSON(),
        reviews: box(".hero-proof").toJSON(),
        arrowTop: box(".scroll-down").top,
      };
    });
    expect(Math.min(panel.top, reviews.top) - actionBottom, `CTA clearance at ${width}px`)
      .toBeGreaterThanOrEqual(16);
    expect(
      panel.left >= reviews.right || reviews.top >= panel.bottom,
      `migration and review badge clearance at ${width}px`,
    ).toBe(true);
    expect(arrowTop - Math.max(panel.bottom, reviews.bottom), `scroll button clearance at ${width}px`)
      .toBeGreaterThanOrEqual(0);
    await expect(page.locator("html")).toHaveJSProperty("scrollWidth", width);
  }
});

test("mobile drawer releases scroll and restores keyboard focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Open navigation" });
  const drawer = page.getByRole("dialog", { name: "Explore Tanzania" });
  await trigger.click();
  await expect(drawer).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.setViewportSize({ width: 920, height: 768 });
  await trigger.click();
  await expect(drawer).toBeVisible();
  await page.setViewportSize({ width: 1101, height: 768 });
  await expect(drawer).toBeHidden();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

test("carousel moves by one card with keyboard and exposes its endpoints", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const rail = page.getByRole("region", { name: "Featured trips" });
  await rail.focus();
  await rail.press("ArrowRight");
  await expect
    .poll(async () => rail.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(150);
  await rail.press("Home");
  await expect.poll(async () => rail.evaluate((el) => el.scrollLeft)).toBe(0);
  await rail.press("End");
  await expect
    .poll(async () =>
      rail.evaluate((el) => el.scrollWidth - el.clientWidth - el.scrollLeft),
    )
    .toBeLessThan(2);
});

test("the trip detail rail shows four desktop cards and can advance", async ({
  page,
}) => {
  await page.goto(figmaRoutes[2].route);
  const rail = page.getByRole("region", { name: "Related trips" });
  const cards = rail.locator(".trip-card");
  await expect(cards).toHaveCount(5);
  const visible = await rail.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return Array.from(element.children).filter((card) => {
      const rect = card.getBoundingClientRect();
      return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1;
    }).length;
  });
  expect(visible).toBe(4);
  await page
    .locator(".related-trips")
    .getByRole("button", { name: "Next trip" })
    .click();
  await expect
    .poll(() => rail.evaluate((element) => element.scrollLeft))
    .toBeGreaterThan(200);
});

test("gallery swipes, keeps vertical scrolling, and returns focus after Escape", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(figmaRoutes[2].route);
  const stage = page.locator(".gallery-stage");
  const shot = page.getByRole("button", { name: "Open photo gallery" });
  await stage.dispatchEvent("pointerdown", {
    pointerType: "touch",
    clientX: 220,
    clientY: 160,
  });
  await stage.dispatchEvent("pointerup", {
    pointerType: "touch",
    clientX: 75,
    clientY: 168,
  });
  await expect(stage.getByText("2 / 5")).toBeVisible();
  await stage.dispatchEvent("pointerdown", {
    pointerType: "touch",
    clientX: 200,
    clientY: 160,
  });
  await stage.dispatchEvent("pointerup", {
    pointerType: "touch",
    clientX: 180,
    clientY: 245,
  });
  await expect(stage.getByText("2 / 5")).toBeVisible();
  await shot.focus();
  await shot.press("ArrowRight");
  await expect(stage.getByText("3 / 5")).toBeVisible();
  await shot.press("Enter");
  const lightbox = page.getByRole("dialog", { name: "Trip photo gallery" });
  await expect(lightbox).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(lightbox).toBeHidden();
  await expect(shot).toBeFocused();
});

test("reduced motion keeps the original content immediately visible", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/destinations");
  const link = page.locator(".destination-bento .tile").first();
  await expect(link.locator("img")).toHaveCSS("transition-duration", "0.32s");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(link).toHaveCSS("animation-name", "none");
  await expect(link.locator("img")).toHaveCSS("transform", "none");
  await expect(link).toBeVisible();
});
