import { expect, test } from "@playwright/test";

test("the safari map, route list and day panels share a selected stop", async ({ page }) => {
  await page.goto("/safaris/tarangire-serengeti-ngorongoro#itinerary");
  const itinerary = page.locator("#itinerary");
  const map = itinerary.getByRole("region", { name: "Interactive trip route map" });
  await expect(itinerary.locator('[data-map-ready="true"]')).toBeVisible();
  await expect(map.locator(".itinerary-pin")).toHaveCount(4);
  const stops = itinerary.getByRole("list", { name: "Route stops" });
  await expect(stops.getByRole("listitem")).toHaveCount(6);
  await stops.getByRole("button", { name: "Day 2 Serengeti National Park" }).click();
  await expect(map.locator(".leaflet-popup-content strong")).toHaveText("Serengeti National Park");
  await map.getByRole("button", { name: /Explore this stop/ }).click();

  const day2 = itinerary.locator('[data-itinerary-day="2"]');
  await expect(day2).toHaveJSProperty("open", true);
  await expect(day2.locator("summary")).toBeFocused();
  await expect(day2.getByRole("img", { name: "Serengeti Serena Safari Lodge" })).toBeVisible();
  const mealPlan = day2.getByRole("button", { name: "Meals: Breakfast" });
  await mealPlan.click();
  await expect(mealPlan).toHaveAttribute("aria-expanded", "true");
  await expect(day2.getByText(/allergies or dietary requirements/)).toBeVisible();
  const stay = day2.getByRole("button", { name: "Tented camp", exact: true });
  await stay.click();
  await expect(stay).toHaveAttribute("aria-pressed", "true");
  await expect(day2.getByText(/which tented camps are available/)).toBeVisible();
  await expect(day2.getByRole("img", { name: "Serengeti Heritage Camp" })).toBeVisible();

  await itinerary.locator('[data-itinerary-day="3"] summary').click();
  await expect(stops.getByRole("button", { name: "Day 3 Ngorongoro Crater" })).toHaveAttribute("aria-pressed", "true");
  await expect(map.locator(".itinerary-pin.is-active")).toHaveAttribute("aria-label", /Ngorongoro Crater/);
  await map.getByRole("button", { name: /Map stop 1.*Arusha/ }).click();
  await expect(stops.getByRole("button", { name: "Day 1 Arusha" })).toHaveAttribute("aria-pressed", "true");
  await itinerary.getByRole("button", { name: "Show full route" }).click();
  await expect(map.locator(".leaflet-popup")).toHaveCount(0);
  await expect(itinerary.getByRole("link", { name: "Request a quote" })).toHaveAttribute("href", "/inquiry?trip=tarangire-serengeti-ngorongoro");
});

test("published stays display matched photos or the available accommodation text", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tented-camping-safari/4-days-tented-camps-safari-tanzania#itinerary");
  await expect(page).toHaveURL(/\/safaris\/4-days-tented-camps-safari-tanzania#itinerary$/);
  const firstStay = page.locator('[data-itinerary-day="1"] .itinerary-accommodation');
  await expect(firstStay.getByText("Farm of Dreams Lodge", { exact: true })).toBeVisible();
  const cover = firstStay.getByRole("img", { name: "Farm of Dreams Lodge", exact: true });
  await expect(cover).toBeVisible();
  await expect.poll(() => cover.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await firstStay.getByRole("button", { name: "Next photo", exact: true }).click();
  await expect(firstStay.getByRole("img", { name: "Pool at Farm of Dreams Lodge" })).toBeVisible();

  await page.goto("/safaris/northern-circuit-camping#itinerary");
  const campsite = page.locator('[data-itinerary-day="1"] .itinerary-accommodation');
  await expect(campsite.getByText("Panorama Campsite", { exact: true })).toBeVisible();
  await expect(campsite.locator(".itinerary-stay-photo, .gallery")).toHaveCount(0);
});

test("day trips use the matching activity or park photo", async ({ page }) => {
  const trips = [
    ["materuni-day-trip", "Materuni Falls cascading through green forest"],
    ["chemka-hot-springs-day-trip", "Turquoise water at Chemka Hot Springs"],
    ["nyerere-fly-in-day-trip", "Elephants at the water's edge in the Nyerere and Selous area"],
    ["arusha-coffee-plantation-tour", "Ripening coffee cherries on a branch"],
  ] as const;
  for (const [slug, alt] of trips) {
    await page.goto("/safaris/" + slug + "#itinerary");
    const photo = page.locator(".itinerary-day-photo").getByRole("img", { name: alt, exact: true });
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }
});

test.describe("touch route map", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("the offline route stays usable and touch panning is opt-in", async ({ page }) => {
    await page.route("https://tile.openstreetmap.org/**", (route) => route.abort("failed"));
    await page.goto("/safaris/kilimanjaro-machame#itinerary");
    const itinerary = page.locator("#itinerary");
    const map = itinerary.getByRole("region", { name: "Interactive trip route map" });
    await expect(itinerary.locator('[data-map-ready="true"][data-local-map="true"]')).toBeVisible();
    await expect(map.locator(".leaflet-local-geography-pane path").first()).toBeAttached();
    await expect(map.locator(".itinerary-pin")).toHaveCount(9);

    const pan = itinerary.getByRole("button", { name: "Pan map" });
    await expect(pan).toHaveAttribute("aria-pressed", "false");
    await expect(map).not.toHaveClass(/leaflet-touch-drag/);
    await pan.tap();
    await expect(pan).toHaveAttribute("aria-pressed", "true");
    await expect(map).toHaveClass(/leaflet-touch-drag/);
    await pan.tap();
    await expect(map).not.toHaveClass(/leaflet-touch-drag/);

    await itinerary.getByRole("button", { name: "Day 6 Uhuru Peak" }).tap();
    await map.getByRole("button", { name: /Explore this stop/ }).tap();
    await expect(itinerary.locator('[data-itinerary-day="6"]')).toHaveJSProperty("open", true);
    await expect(page.locator("html")).toHaveJSProperty("scrollWidth", 390);
  });
});
