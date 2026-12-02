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
  const mealPlan = day2.getByRole("button", { name: "Meals: Breakfast" });
  await mealPlan.click();
  await expect(mealPlan).toHaveAttribute("aria-expanded", "true");
  await expect(day2.getByText(/allergies or dietary requirements/)).toBeVisible();
  const stay = day2.getByRole("button", { name: "Tented camp", exact: true });
  await stay.click();
  await expect(stay).toHaveAttribute("aria-pressed", "true");
  await expect(day2.getByText(/which tented camps are available/)).toBeVisible();

  await itinerary.locator('[data-itinerary-day="3"] summary').click();
  await expect(stops.getByRole("button", { name: "Day 3 Ngorongoro Crater" })).toHaveAttribute("aria-pressed", "true");
  await expect(map.locator(".itinerary-pin.is-active")).toHaveAttribute("aria-label", /Ngorongoro Crater/);
  await map.getByRole("button", { name: /Map stop 1.*Arusha/ }).click();
  await expect(stops.getByRole("button", { name: "Day 1 Arusha" })).toHaveAttribute("aria-pressed", "true");
  await itinerary.getByRole("button", { name: "Show full route" }).click();
  await expect(map.locator(".leaflet-popup")).toHaveCount(0);
  await expect(itinerary.getByRole("link", { name: "Request a quote" })).toHaveAttribute("href", "/inquiry?trip=tarangire-serengeti-ngorongoro");
});

test("the itinerary shows the route on mobile when base tiles are unavailable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("https://tile.openstreetmap.org/**", (route) => route.abort("failed"));
  await page.goto("/safaris/kilimanjaro-machame#itinerary");
  const itinerary = page.locator("#itinerary");
  const map = itinerary.getByRole("region", { name: "Interactive trip route map" });
  await expect(itinerary.locator('[data-map-ready="true"][data-local-map="true"]')).toBeVisible();
  await expect(map.locator(".leaflet-local-geography-pane path").first()).toBeAttached();
  await expect(map.locator(".itinerary-pin")).toHaveCount(9);
  await itinerary.getByRole("button", { name: "Day 6 Uhuru Peak" }).click();
  await map.getByRole("button", { name: /Explore this stop/ }).click();
  await expect(itinerary.locator('[data-itinerary-day="6"]')).toHaveJSProperty("open", true);
  await expect(page.locator("html")).toHaveJSProperty("scrollWidth", 390);
});
