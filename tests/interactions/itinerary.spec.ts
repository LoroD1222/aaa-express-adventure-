import { expect, test } from "@playwright/test";

for (const size of [{ width: 1292, height: 1074 }, { width: 1366, height: 768 }, { width: 1292, height: 700 }, { width: 900, height: 720 }]) {
  test(`the route stays in view while reading itinerary days at ${size.width}×${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/safaris/tarangire-serengeti-ngorongoro#itinerary");
    const route = page.getByRole("complementary", { name: "Trip route" });
    const layout = page.locator(".itinerary-layout");
    await expect(page.getByRole("button", { name: "Collapse all days" })).toBeVisible();
    await expect(route).toHaveCSS("overflow-y", "visible");
    const dayLinks = route.getByRole("group", { name: "Itinerary days" });
    await expect(dayLinks.getByRole("button")).toHaveText(["Day 1", "Day 2", "Day 3", "Day 4"]);
    await expect(dayLinks).toHaveCSS("overflow-y", "visible");
    await expect(route.getByRole("list", { name: "Route stops" })).toHaveCount(0);
    const layoutTop = await layout.evaluate(el => el.getBoundingClientRect().top + window.scrollY);
    for (const distance of [300, 850]) {
      await page.evaluate(y => window.scrollTo({ top: y, behavior: "instant" }), layoutTop + distance);
      const tabs = page.locator(".trip-tabs");
      const navBottom = await tabs.evaluate(el =>
        getComputedStyle(el).position === "sticky" ? el.getBoundingClientRect().bottom : 0);
      const box = (await route.boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(navBottom);
      expect(box.y - navBottom).toBeLessThanOrEqual(20);
      expect(box.y + box.height).toBeLessThanOrEqual(size.height);
      await expect(route.getByRole("heading", { name: "Your route" })).toBeInViewport();
    }
    const quote = route.getByRole("link", { name: "WhatsApp us" });
    await quote.scrollIntoViewIfNeeded();
    await expect(quote).toBeInViewport({ ratio: 1 });
    await page.locator("#inclusions").evaluate(el => el.scrollIntoView({ behavior: "instant" }));
    await expect(route).not.toBeInViewport();
  });
}

test("the route sidebar stays below the trip navigation while scrolling the itinerary", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/safaris/kilimanjaro-lemosho#itinerary");
  const sidebar = page.getByRole("complementary", { name: "Trip route" });
  await page.locator(".itinerary-layout").evaluate((layout) => {
    window.scrollBy(0, layout.getBoundingClientRect().top + 80);
  });

  const initial = (await sidebar.boundingBox())!;
  const tabs = (await page.locator(".trip-tabs").boundingBox())!;
  expect(initial.y).toBeGreaterThanOrEqual(tabs.y + tabs.height);
  expect(initial.y + initial.height).toBeLessThanOrEqual(800);

  await page.evaluate(() => window.scrollBy(0, 160));
  expect((await sidebar.boundingBox())!.y).toBeCloseTo(initial.y);

  await page.locator("#inclusions").evaluate((section) => {
    section.scrollIntoView({ block: "start" });
  });
  const afterItinerary = (await sidebar.boundingBox())!;
  expect(afterItinerary.y + afterItinerary.height).toBeLessThanOrEqual(tabs.y + tabs.height);
});

test("the safari map, visible day buttons and day panels stay in sync", async ({ page }) => {
  await page.setViewportSize({ width: 1292, height: 1074 });
  await page.goto("/safaris/tarangire-serengeti-ngorongoro#itinerary");
  const itinerary = page.locator("#itinerary");
  const routeCard = itinerary.locator(".itinerary-route-card");
  const map = routeCard.getByRole("region", { name: "Interactive trip route map" });
  await expect(routeCard.locator('[data-map-ready="true"]')).toBeVisible();
  await expect(itinerary.getByRole("dialog")).toHaveCount(0);
  await expect(map.locator(".itinerary-pin")).toHaveCount(4);
  const days = routeCard.getByRole("group", { name: "Itinerary days" });
  await expect(days.getByRole("button")).toHaveText(["Day 1", "Day 2", "Day 3", "Day 4"]);
  const day2 = itinerary.locator('[data-itinerary-day="2"]');
  await day2.locator("summary").click();
  await expect(day2).toHaveJSProperty("open", false);
  const pins = map.locator(".itinerary-pin");
  const positions = await pins.evaluateAll((markers) => markers.map((marker) => (marker as HTMLElement).style.transform));
  await days.getByRole("button", { name: "Day 2", exact: true }).press("Enter");
  await expect(days.getByRole("button", { name: "Day 2", exact: true })).toHaveAttribute("aria-current", "true");
  await expect(map.locator(".itinerary-pin.is-active")).toHaveAttribute("aria-label", /Serengeti National Park/);
  await expect(routeCard.getByRole("link", { name: "Serengeti National Park" })).toHaveAttribute("href", "/destinations/serengeti");
  await expect(map.locator(".leaflet-popup")).toHaveCount(0);
  expect(await pins.evaluateAll((markers) => markers.map((marker) => (marker as HTMLElement).style.transform))).toEqual(positions);
  await map.getByRole("button", { name: "Zoom in" }).click({ trial: true });
  await map.getByRole("button", { name: "Zoom out" }).click({ trial: true });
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

  const day3 = itinerary.locator('[data-itinerary-day="3"]');
  await day3.locator("summary").click();
  await expect(day3).toHaveJSProperty("open", false);
  await day3.locator("summary").click();
  await expect(days.getByRole("button", { name: "Day 3", exact: true })).toHaveAttribute("aria-current", "true");
  await expect(map.locator(".itinerary-pin.is-active")).toHaveAttribute("aria-label", /Ngorongoro Crater/);
  await map.getByRole("button", { name: /Map stop 1.*Arusha/ }).click();
  await expect(days.getByRole("button", { name: "Day 1", exact: true })).toHaveAttribute("aria-current", "true");
  const showFullRoute = routeCard.getByRole("button", { name: "Show full route" });
  const mapSize = await map.boundingBox();
  await showFullRoute.press("Enter");
  const dialog = itinerary.getByRole("dialog", { name: /Tarangire, Serengeti/ });
  await expect(dialog.getByRole("button", { name: "Close route map" })).toBeFocused();
  await expect(dialog.locator('[data-map-ready="true"]')).toBeVisible();
  const fullMap = dialog.getByRole("region", { name: "Interactive trip route map" });
  const fullStops = dialog.getByRole("list", { name: "Route stops" });
  const detail = dialog.getByRole("region", { name: "Selected stop" });
  await expect(fullMap.locator(".itinerary-map-route")).toHaveAttribute("stroke-dasharray", "12 10");
  await expect(fullMap.locator(".itinerary-pin")).toHaveCount(6);
  for (const marker of await fullMap.locator(".itinerary-pin").all()) {
    await expect(marker).toBeInViewport({ ratio: 1 });
  }
  await fullStops.getByRole("button", { name: /Day 2 Serengeti National Park/ }).click();
  const popup = fullMap.locator(".leaflet-popup-content");
  await expect(popup.locator("strong")).toHaveText("Serengeti National Park");
  await expect(popup.locator("p")).toHaveCount(0);
  await expect(popup.getByRole("button", { name: /Explore this stop/ })).toBeVisible();
  await expect(fullMap.locator(".leaflet-popup")).toBeInViewport({ ratio: 1 });
  await expect(fullMap.getByRole("button", { name: /Map stop 3: Serengeti/ })).toHaveAttribute("aria-pressed", "true");
  await expect(detail.getByRole("link", { name: "About the destination" })).toHaveAttribute("href", "/destinations/serengeti");
  await expect(detail.locator("p").first()).toContainText(/Serengeti/i);
  await fullMap.getByRole("button", { name: "Map stop 6: Arusha, Day 4" }).press("Space");
  await expect(fullStops.getByRole("button", { name: /Day 4 Arusha/ })).toHaveAttribute("aria-pressed", "true");
  await expect(detail.getByText("Day 4", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Reset view" }).click();
  await expect(fullMap.locator(".leaflet-popup")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(showFullRoute).toBeFocused();
  expect((await map.boundingBox())?.height).toBe(mapSize?.height);
  await expect(map.locator(".itinerary-pin")).toHaveCount(4);
  await expect(days.getByRole("button", { name: "Day 1", exact: true })).toHaveAttribute("aria-current", "true");
  await expect(itinerary.getByRole("link", { name: "Request a quote" })).toHaveAttribute("href", "/inquiry?trip=tarangire-serengeti-ngorongoro");
});

test("long itineraries show every day including days without a map stop", async ({ page }) => {
  await page.setViewportSize({ width: 1292, height: 700 });
  await page.goto("/safaris/17-day-tanzania-safari-and-kilimanjaro-climb#itinerary");
  const days = page.getByRole("group", { name: "Itinerary days" });
  await expect(days.getByRole("button")).toHaveCount(17);
  await expect(days).toHaveCSS("overflow-y", "visible");
  await days.getByRole("button", { name: "Day 17", exact: true }).click();
  await expect(page.locator('[data-itinerary-day="17"] summary')).toBeFocused();

  await page.goto("/safaris/14-days-tanzania-trekking-safari#itinerary");
  await expect(days.getByRole("button")).toHaveCount(14);
  await days.getByRole("button", { name: "Day 8", exact: true }).click();
  await expect(page.locator('[data-itinerary-day="8"] summary')).toBeFocused();
  const map = page.getByRole("region", { name: "Interactive trip route map" });
  await expect(map.locator(".itinerary-pin.is-active")).toHaveCount(0);
  await page.getByRole("button", { name: "Show full route" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("published stays display matched photos or the available accommodation text", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tented-camping-safari/4-days-tented-camps-safari-tanzania#itinerary");
  await expect(page).toHaveURL(/\/safaris\/4-days-tented-camps-safari-tanzania#itinerary$/);
  const firstStay = page.locator('[data-itinerary-day="1"] .itinerary-accommodation');
  await expect(firstStay.getByText("Farm of Dreams Lodge", { exact: true })).toBeVisible();
  const cover = firstStay.getByRole("img", { name: "Farm of Dreams Lodge", exact: true });
  await expect(cover).toBeVisible();
  await cover.scrollIntoViewIfNeeded();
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
    ["chemka-hot-springs-day-trip", /Chemka|Kikuletwa/i],
    ["nyerere-fly-in-day-trip", /Nyerere|Selous|Rufiji/i],
    ["arusha-coffee-plantation-tour", "Ripening coffee cherries on a branch"],
  ] as const;
  for (const [slug, alt] of trips) {
    await page.goto("/safaris/" + slug + "#itinerary");
    const photo = page.locator(".itinerary-day-photo").getByRole("img", { name: alt });
    await expect(photo).toBeVisible();
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }
});

test.describe("touch route map", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("the offline route stays usable and touch panning is opt-in", async ({ page }) => {
    await page.route("https://tile.openstreetmap.org/**", (route) => route.abort("failed"));
    await page.goto("/safaris/kilimanjaro-machame#itinerary");
    const itinerary = page.locator("#itinerary");
    const routeCard = itinerary.locator(".itinerary-route-card");
    const map = routeCard.getByRole("region", { name: "Interactive trip route map" });
    await expect(routeCard.locator('[data-map-ready="true"][data-local-map="true"]')).toBeVisible();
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

    const days = routeCard.getByRole("group", { name: "Itinerary days" });
    await expect(days.getByRole("button")).toHaveCount(7);
    await days.getByRole("button", { name: "Day 6", exact: true }).tap();
    await expect(map.locator(".itinerary-pin.is-active")).toHaveAttribute("aria-label", /Uhuru Peak/);
    await expect(map.locator(".leaflet-popup")).toHaveCount(0);
    await expect(itinerary.locator('[data-itinerary-day="6"]')).toHaveJSProperty("open", true);
    await routeCard.getByRole("button", { name: "Show full route" }).tap();
    const dialog = itinerary.getByRole("dialog");
    await expect(dialog.locator('[data-map-ready="true"][data-local-map="true"]')).toBeVisible();
    const fullMap = dialog.getByRole("region", { name: "Interactive trip route map" });
    const mapBox = (await fullMap.boundingBox())!;
    const sidebarBox = (await dialog.getByRole("list", { name: "Route stops" }).boundingBox())!;
    expect(sidebarBox.y).toBeGreaterThan(mapBox.y + mapBox.height);
    await expect(dialog).toBeInViewport({ ratio: 1 });
    await dialog.getByRole("button", { name: "Close route map" }).tap();
    await expect(dialog).toBeHidden();
    await expect(routeCard.getByRole("button", { name: "Show full route" })).toBeFocused();
    await expect(page.locator("html")).toHaveJSProperty("scrollWidth", 390);
  });
});
