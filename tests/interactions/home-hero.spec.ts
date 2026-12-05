import { expect, test, type Page } from "@playwright/test";
import { bundledDesktopHeroVideo, bundledMobileHeroVideo } from "../../lib/home-hero-media";

const mobileSetting = process.env.HOME_HERO_VIDEO_SRC?.trim();
const videoSource = mobileSetting ?? bundledMobileHeroVideo;
const bundledVideo = videoSource === bundledMobileHeroVideo;
const desktopSource = process.env.HOME_HERO_DESKTOP_VIDEO_SRC?.trim()
  ?? (mobileSetting === "" ? "" : bundledDesktopHeroVideo);

function mediaRequests(page: Page) {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "media" || /\.mp4(?:\?|$)/.test(request.url())) {
      requests.push(request.url());
    }
  });
  return requests;
}

test("desktop media grows independently, and keyboard focus settles the intro", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const hero = page.locator(".home-hero");
  await expect(hero.locator(".hero-frame")).toHaveCSS("transform", "none");
  await expect(hero.locator(".home-hero-media")).toHaveCSS("animation-name", "home-hero-grow, home-hero-crop");
  await expect(hero.getByRole("heading", { level: 1 })).toHaveAccessibleName("Tanzania, the wild way.");

  await page.keyboard.press("Tab");
  const quote = hero.getByRole("link", { name: "Plan my Tanzania trip" });
  await quote.focus();
  await expect(hero).toHaveAttribute("data-hero-settled", "");
  await expect(quote.locator(".home-hero-label")).toHaveCSS("opacity", "1");
  await expect(hero.getByRole("link", { name: "Explore safaris" })).toHaveAttribute("href", "/safaris");
  await expect(hero.getByRole("link", { name: /Traveller reviews/ })).toHaveAttribute("href", "/reviews");
  await expect(hero.getByRole("link", { name: /Great migration/i })).toHaveAttribute("href", "/destinations/serengeti#migration");
  await quote.press("Enter");
  await expect(page).toHaveURL(/\/inquiry$/);
});

test("closing a hovered desktop menu does not replay the homepage intro", async ({ page }) => {
  await page.setViewportSize({ width: 1259, height: 1065 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const hero = page.locator(".home-hero");
  const nav = hero.getByRole("navigation", { name: "Main navigation" });
  const toggle = nav.getByRole("button", { name: "Safaris menu" });
  await nav.getByRole("link", { name: "Safaris", exact: true }).hover();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(hero.locator(".home-hero-media")).toHaveCSS("animation-name", "none");
});

test("desktop plays the landscape video and switches to the tablet still", async ({ page }) => {
  test.skip(!desktopSource, "Desktop video is disabled for this build.");
  const requests = mediaRequests(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const hero = page.locator(".home-hero");
  const video = hero.locator("video");
  await expect(video).toHaveAttribute("src", desktopSource);
  await expect(video).toHaveJSProperty("muted", true);
  await expect(video).toHaveJSProperty("loop", true);
  await expect(video).toHaveCSS("opacity", "1");
  await expect.poll(() => video.evaluate((clip: HTMLVideoElement) => clip.currentTime)).toBeGreaterThan(0);
  expect([...new Set(requests)]).toEqual([new URL(desktopSource, page.url()).href]);

  await page.setViewportSize({ width: 960, height: 900 });
  await expect(video).toHaveCount(0);
  await expect(hero.locator("picture img")).toBeVisible();
});

test("the mobile intro preserves layout and the planner reveals once", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const frame = page.locator(".home-hero .hero-frame");
  const migration = frame.getByRole("link", { name: /Great migration/i });
  await expect(frame).toHaveCSS("animation-name", "home-hero-grow");
  await expect(migration).toHaveCSS("animation-name", "home-hero-fade-up");
  await expect.poll(() => migration.locator(".active").evaluate((season) =>
    getComputedStyle(season, "::before").animationName,
  )).toBe("home-hero-season-fill");
  const originalSize = await frame.evaluate((element: HTMLElement) => [element.offsetWidth, element.offsetHeight]);
  await expect(page.locator("html")).toHaveJSProperty("scrollWidth", 320);
  await expect(migration).toHaveCSS("opacity", "1");
  await expect(page.locator(".home-hero-primary .arrow")).toHaveCSS("opacity", "1");
  await expect(page.locator("html")).toHaveJSProperty("scrollWidth", 320);
  expect(await frame.evaluate((element: HTMLElement) => [element.offsetWidth, element.offsetHeight])).toEqual(originalSize);

  const planner = page.locator(".planner-layout");
  await expect(planner).toHaveAttribute("data-scroll-reveal", "pending");
  await planner.scrollIntoViewIfNeeded();
  await expect(planner).toHaveAttribute("data-scroll-reveal", "entered");
  await frame.scrollIntoViewIfNeeded();
  await planner.scrollIntoViewIfNeeded();
  await expect(planner).toHaveAttribute("data-scroll-reveal", "entered");
});

test("the animated mobile drawer scrolls internally and restores focus on Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 380 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    document.addEventListener("animationstart", (event) => {
      if (event.animationName !== "home-hero-grow" || !(event.target instanceof Element)) return;
      if (!event.target.matches(".home-hero .hero-frame")) return;
      for (const animation of event.target.getAnimations()) {
        animation.pause();
        animation.currentTime = 700;
      }
    });
  });
  await page.goto("/");
  await expect(page.locator(".planner-layout")).toHaveAttribute("data-scroll-reveal", "pending");
  const opener = page.getByRole("button", { name: "Open navigation" });
  await opener.click();
  const drawer = page.getByRole("dialog", { name: "Explore Tanzania" });
  const close = drawer.getByRole("button", { name: "Close navigation" });
  await expect(drawer).toBeVisible();
  await expect(close.locator(".mobile-menu-icon > span").nth(1)).toHaveCSS("opacity", "0");
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  expect(await drawer.evaluate((element) => element.scrollHeight)).toBeGreaterThan(380);
  await drawer.getByRole("link", { name: "Plan my trip" }).scrollIntoViewIfNeeded();
  expect(await drawer.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(opener).toBeFocused();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "no-preference", viewport: { width: 390, height: 844 } });

  test("the poster, primary CTA and mobile links work", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator(".home-hero");
    await expect(hero.locator(".home-hero-media")).toHaveCSS("animation-name", "none");
    await expect(hero.getByRole("img", { name: "Wildebeest on the plains of Tanzania" })).toBeVisible();
    await expect(hero.getByRole("link", { name: "Plan my Tanzania trip" })).toBeVisible();
    await hero.locator(".mobile-nav-fallback > summary").click();
    await hero.locator(".mobile-nav-fallback").getByRole("link", { name: "Safaris", exact: true }).click();
    await expect(page).toHaveURL(/\/safaris$/);
  });
});

test.describe("configured mobile footage", () => {
  test.skip(!videoSource, "The video was disabled for this build.");
  test.use({ reducedMotion: "no-preference", viewport: { width: 700, height: 900 } });

  test("the poster stays until autoplay presents the first frame", async ({ page }) => {
    await page.addInitScript(() => {
      const requestFrame = HTMLVideoElement.prototype.requestVideoFrameCallback;
      HTMLVideoElement.prototype.requestVideoFrameCallback = function (callback) {
        return requestFrame.call(this, (now, metadata) => {
          Object.assign(window, { releaseHeroFrame: () => callback(now, metadata) });
        });
      };
    });
    await page.goto("/");
    const hero = page.locator(".home-hero");
    const video = hero.locator("video");
    await expect(video).toHaveAttribute("src", videoSource);
    await expect(video).toHaveJSProperty("muted", true);
    await expect(video).toHaveJSProperty("loop", true);
    await expect(video).toHaveJSProperty("playsInline", true);
    await page.waitForFunction(() => "releaseHeroFrame" in window);
    await expect(video).toHaveCSS("opacity", "0");
    const poster = hero.locator("picture img");
    await expect(poster).toBeVisible();
    if (bundledVideo && !process.env.HOME_HERO_VIDEO_POSTER?.trim()) {
      await expect.poll(() => poster.evaluate((image: HTMLImageElement) => image.currentSrc))
        .toMatch(/\/videos\/aaa-home-portrait\.webp$/);
    }
    await page.evaluate(() => {
      if ("releaseHeroFrame" in window && typeof window.releaseHeroFrame === "function") window.releaseHeroFrame();
    });
    await expect(video).toHaveCSS("opacity", "1");
    await expect(video).toHaveJSProperty("paused", false);
    await expect(hero.getByRole("button", { name: /safari video/i })).toHaveCount(0);
    await hero.getByRole("link", { name: "Explore safaris" }).click();
    await expect(page).toHaveURL(/\/safaris$/);
  });

  test("tablet, reduced motion, and data saver make no video request", async ({ page }) => {
    const videos = mediaRequests(page);
    await page.setViewportSize({ width: 701, height: 900 });
    await page.goto("/");
    const opener = page.getByRole("button", { name: "Open navigation" });
    await opener.click();
    await expect(page.getByRole("dialog", { name: "Explore Tanzania" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".home-hero video")).toHaveCount(0);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await expect(page.locator(".home-hero")).toHaveAttribute("data-hero-settled", "");
    await expect(page.locator(".home-hero video")).toHaveCount(0);
    await expect(page.locator(".home-hero .migration")).toHaveCSS("animation-name", "none");
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator(".home-hero video")).toHaveCount(0);

    await page.addInitScript(() => {
      Object.defineProperty(navigator, "connection", {
        configurable: true,
        value: Object.assign(new EventTarget(), { saveData: true }),
      });
    });
    await page.reload();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(page.locator(".home-hero")).toHaveAttribute("data-hero-settled", "");
    await expect(page.locator(".home-hero video")).toHaveCount(0);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator(".home-hero video")).toHaveCount(0);
    expect(videos).toEqual([]);
  });

  test("the poster is visible when media fails", async ({ page }) => {
    await page.route(`**${videoSource}`, (route) => route.abort());
    await Promise.all([
      page.waitForEvent("requestfailed", (request) => request.url().endsWith(videoSource)),
      page.goto("/"),
    ]);
    await expect(page.locator(".home-hero video")).toHaveCount(0);
    await expect(page.locator(".home-hero picture img")).toBeVisible();
    await expect(page.getByRole("button", { name: /safari video/ })).toHaveCount(0);
  });

  test("the poster remains when autoplay is unavailable", async ({ page }) => {
    await page.addInitScript(() => {
      // Simulate a browser that does not start the video automatically.
      const observer = new MutationObserver(() => {
        const video = document.querySelector<HTMLVideoElement>(".home-hero video[autoplay]");
        if (video) video.autoplay = false;
      });
      observer.observe(document, { subtree: true, childList: true });
    });
    await page.goto("/");
    const video = page.locator(".home-hero video");
    await expect(video).toHaveJSProperty("paused", true);
    await expect(video).toHaveCSS("opacity", "0");
    await expect(page.locator(".home-hero picture img")).toBeVisible();
  });
});
