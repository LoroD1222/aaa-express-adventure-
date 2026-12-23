import { test, expect } from "@playwright/test";
import { inquirySchema, inquiryText } from "../../lib/inquiry";
import { riverTrip, tripPath, trips } from "../../lib/site";
import { figmaRoutes } from "../../lib/routes";
import { advanceInquiry } from "./inquiry-steps";

test("desktop dropdowns support hover, click, keyboard, and Escape", async ({
  page,
}) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const safaris = nav.getByRole("button", { name: "Safaris menu" });
  await nav.getByRole("link", { name: "Safaris", exact: true }).hover();
  await expect(safaris).toHaveAttribute("aria-expanded", "true");
  await nav.getByRole("link", { name: "Northern circuit", exact: true }).hover();
  await expect(safaris).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(safaris).toHaveAttribute("aria-expanded", "false");

  await nav.getByRole("link", { name: "Destinations", exact: true }).hover();
  const destinations = nav.getByRole("button", { name: "Destinations menu" });
  await expect(destinations).toHaveAttribute("aria-expanded", "true");
  await nav.getByRole("link", { name: "Blog", exact: true }).hover();
  await expect(destinations).toHaveAttribute("aria-expanded", "false");

  for (const label of ["Safaris", "Destinations", "About"]) {
    const toggle = nav.getByRole("button", {
      name: label + " menu",
      exact: true,
    });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  }
  await destinations.press("Enter");
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: "All destinations", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(destinations).toBeFocused();
  await expect(destinations).toHaveAttribute("aria-expanded", "false");
  await destinations.click();
  await nav.getByRole("link", { name: "Serengeti", exact: true }).click();
  await expect(page).toHaveURL(/\/destinations\/serengeti$/);
});

test("mobile drawer, submenu and navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  const drawer = page.getByRole("dialog");
  await expect(drawer).toBeVisible();
  await drawer.getByText("More", { exact: true }).first().click();
  await drawer
    .getByRole("link", { name: "Southern circuit", exact: true })
    .click();
  await expect(drawer).toBeHidden();
  await expect(page).toHaveURL(/type=Southern/);
  await expect(
    page.getByRole("button", { name: "Southern circuit", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("the planner replaces the illustrated route as destinations change", async ({ page }) => {
  await page.setViewportSize({ width: 1259, height: 1065 });
  await page.goto("/");
  const planner = page.locator(".planner");
  const map = planner.getByRole("group", { name: "Tanzania route map" });
  const artwork = map.locator("img");
  await expect(artwork).toHaveAttribute("src", /imgTanzaniaMap\.webp$/);
  await expect(map.locator(".map-route")).toHaveCount(0);
  await planner.getByRole("button", { name: "Zanzibar" }).click();
  await expect(artwork).toHaveAttribute("src", /imgTanzaniaMapBase\.webp$/);
  const route = map.locator(".map-route polyline").first();
  await expect(route).toHaveAttribute("points", "600,157 536,147 506,116 696,269");
  await planner.getByRole("button", { name: /Zanzibar/ }).click();
  await expect(artwork).toHaveAttribute("src", /imgTanzaniaMap\.webp$/);
  await expect(map.locator(".map-route")).toHaveCount(0);
});

test("the trip planner carries its choices through the inquiry to the email", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const planner = page.locator(".planner");
  await planner.getByRole("button", { name: /Ngorongoro/ }).click();
  await planner.getByRole("button", { name: "Tarangire", exact: true }).click();
  await planner.getByRole("button", { name: "Zanzibar", exact: true }).click();
  await expect(
    planner.getByRole("button", { name: /Tarangire/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await planner.getByRole("button", { name: "Increase days" }).click();
  await planner.getByRole("button", { name: "Increase travellers" }).click();
  await planner.getByRole("button", { name: "Luxury", exact: true }).click();
  const month = planner.getByLabel("Travel month", { exact: true });
  const nextYear = Number((await month.inputValue()).slice(0, 4)) + 1;
  await month.fill(nextYear + "-02");
  await planner.getByRole("link", { name: "Get free quote" }).click();
  await advanceInquiry(page, 2);
  await expect(page.getByRole("spinbutton", { name: "Adults", exact: true })).toHaveValue("3");
  await advanceInquiry(page, 3);
  const months = page.getByRole("group", { name: "Travel month", exact: true });
  await expect(months.getByRole("button", { name: "February", exact: true })).toHaveAttribute("aria-pressed", "true");
  await advanceInquiry(page, 4);
  await expect(page.getByLabel("Number of days")).toHaveValue("5");
  await advanceInquiry(page, 5);
  await expect(
    page.getByRole("button", { name: "Luxury", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await advanceInquiry(page, 7);
  const destinations = "Serengeti, Tarangire, Zanzibar";
  const notes = "Please include a beach stay.";
  await expect(page.getByRole("textbox", { name: "Destinations", exact: true })).toHaveValue(destinations);
  await page.getByRole("textbox", { name: "Trip notes", exact: true }).fill(notes);
  await advanceInquiry(page, 8);

  const review = page.locator(".inquiry-review");
  await expect(review).toContainText(destinations);
  await expect(review).toContainText("February " + nextYear);
  await review.getByRole("button", { name: "Edit travel dates" }).click();
  await months.getByRole("button", { name: "March", exact: true }).click();
  await page.getByRole("button", { name: "Review answers" }).click();
  await expect(review).toContainText("March " + nextYear);

  await page.getByLabel(/^Full name/).fill("Playwright Test");
  await page.getByLabel(/^Email/).fill("traveller@example.com");
  await page.getByLabel(/^Country/).fill("Tanzania");
  await page.getByRole("checkbox").check();
  await page.route("**/api/inquiry", (route) => route.fulfill({ status: 201, json: { sent: true } }));
  const response = page.waitForResponse("**/api/inquiry");
  await page.getByRole("button", { name: "Send my inquiry" }).click();
  const inquiry = inquirySchema.parse((await response).request().postDataJSON());
  expect(inquiry).toMatchObject({ destinations, days: 5, adults: 3, lodge: "Luxury", message: notes });
  const emailText = inquiryText(inquiry);
  expect(emailText.split("\n")).toEqual(expect.arrayContaining([
    "Destinations: " + destinations,
    "Travel timing: March " + nextYear,
    "Days: 5",
    "Adults: 3",
    "Accommodation: Luxury",
    notes,
  ]));
  expect(emailText).not.toContain("February");
  expect(emailText).not.toContain("Flexible");
  await expect(page.getByRole("status")).toContainText("Your inquiry was sent");
});

test("catalog filters, sorts, and opens a catalog trip", async ({ page }) => {
  await page.goto("/safaris");
  await page
    .getByLabel("Trip type", { exact: true })
    .selectOption("Kilimanjaro");
  await page.getByLabel("Duration", { exact: true }).selectOption("7+ days");
  await page.getByLabel("Budget", { exact: true }).selectOption("Mid-range");
  await page.getByLabel("Sort", { exact: true }).selectOption("Shortest first");
  const longKilimanjaroTrips = trips.filter((trip) => trip.type === "Kilimanjaro" && trip.days >= 7 && trip.budget === "Mid-range");
  await expect(page.locator(".trip-card")).toHaveCount(longKilimanjaroTrips.length);
  await expect(page.locator(".trip-card h3").first()).toContainText("Machame");
  await page.locator(".trip-card h3 a").first().click();
  await expect(page).toHaveURL(tripPath(trips[9]));
});

test("day trips sort stays usable on narrow screens and reorders the results", async ({ page }) => {
  await page.setViewportSize({ width: 546, height: 1065 });
  await page.goto("/day-trips#results-heading");
  const toolbar = page.locator("#results-heading");
  const sort = toolbar.getByRole("combobox", { name: "Sort" });
  const durations = page.locator("#trip-results .trip-card .trip-days");
  const readDays = async () => (await durations.allTextContents()).map((days) => parseInt(days.trim(), 10));
  const recommended = await readDays();

  await expect(sort).toHaveValue("Recommended");
  await expect(sort).toHaveCSS("min-height", "44px");
  await sort.selectOption("Shortest first");
  const shortest = await readDays();
  expect(shortest).toEqual([...shortest].sort((a, b) => a - b));
  await sort.selectOption("Longest first");
  const longest = await readDays();
  expect(longest).toEqual([...longest].sort((a, b) => b - a));
  expect(shortest[0]).toBeLessThan(longest[0]);
  await sort.selectOption("Recommended");
  expect(await readDays()).toEqual(recommended);

  await page.setViewportSize({ width: 320, height: 800 });
  const toolbarBounds = (await toolbar.boundingBox())!;
  const sortBounds = (await sort.boundingBox())!;
  expect(sortBounds.x).toBeCloseTo(toolbarBounds.x);
  expect(sortBounds.width).toBeCloseTo(toolbarBounds.width);
  await sort.focus();
  await expect(sort).toBeFocused();
});

test("the migration marker moves inside the centered mobile map", async ({ page }) => {
  await page.setViewportSize({ width: 512, height: 1065 });
  await page.goto("/safaris#when-to-go");
  const planner = page.locator("#when-to-go");
  const viewport = planner.locator(".season-map-viewport");
  const marker = viewport.locator(".season-location > i");
  const pin = planner.locator(".season-pin");

  await planner.getByRole("button", { name: "December", exact: true }).click();
  await expect(pin).toHaveText("Ndutu");
  const mapBounds = (await viewport.boundingBox())!;
  const southern = (await marker.boundingBox())!;
  const southernCenter = southern.x + southern.width / 2;
  expect(southernCenter).toBeGreaterThan(mapBounds.x + mapBounds.width * 0.4);
  expect(southernCenter).toBeLessThan(mapBounds.x + mapBounds.width * 0.6);

  await planner.getByRole("button", { name: "August", exact: true }).click();
  await expect(pin).toHaveText("Mara River");
  await expect(planner.getByRole("status")).toContainText("Typical herd location: Mara River");
  const northern = (await marker.boundingBox())!;
  const northernOffset = northern.y - (await viewport.boundingBox())!.y;
  expect(northernOffset).toBeGreaterThan(0);
  expect(northernOffset).toBeLessThan(southern.y - mapBounds.y);
  await expect(planner.getByRole("link", { name: "Plan an August safari" }))
    .toHaveAttribute("href", /^\/inquiry\?month=\d{4}-08$/);
});

test("destination filters, season selector and guest review filters", async ({
  page,
}) => {
  await page.goto("/destinations");
  await page
    .getByRole("button", { name: "Southern circuit", exact: true })
    .click();
  await expect(page.locator(".tile")).toHaveCount(2);
  await expect(page.getByRole("status")).toHaveText("2 destinations");
  await page.goto("/safaris");
  await page.getByRole("button", { name: "August", exact: true }).click();
  await expect(page.locator(".season-card").getByRole("status")).toContainText(
    "In August",
  );
  await expect(page.locator(".season-pin")).toHaveText("Mara River");
  await page.goto("/reviews");
  await expect(page.locator(".review-card")).toHaveCount(9);
  await page.getByRole("button", { name: "Load more reviews" }).click();
  await expect(page.locator(".review-card")).toHaveCount(10);
  await page.getByRole("button", { name: "Kilimanjaro", exact: true }).click();
  await expect(page.locator(".review-card")).toHaveCount(2);
  await expect(page.getByRole("status")).toHaveText("Showing 2 of 2 Kilimanjaro reviews");
  await page.getByLabel("Sort reviews").selectOption("oldest");
  await expect(page.locator(".review-card").first()).toContainText("Himalaya");
  await page.getByRole("button", { name: "Zanzibar", exact: true }).click();
  await expect(page.locator(".review-card")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Browse traveller reviews on Tripadvisor" })).toBeVisible();
  await page.getByRole("button", { name: "Clear filter" }).press("Enter");
  const allReviews = page.getByRole("button", { name: "All", exact: true });
  await expect(allReviews).toBeFocused();
  await expect(allReviews).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".review-card")).toHaveCount(9);
});

test("trip tabs, gallery, itinerary and FAQs work", async ({ page }) => {
  await page.goto(tripPath(riverTrip));
  await page
    .getByRole("navigation", { name: "Trip sections" })
    .getByRole("link", { name: "Itinerary", exact: true })
    .click();
  await expect(page).toHaveURL(/#itinerary$/);
  await expect(page.locator(".itinerary-list details[open]")).toHaveCount(6);
  await page.getByRole("button", { name: "Collapse all days" }).click();
  await expect(page.locator(".itinerary-list details[open]")).toHaveCount(0);
  await page.getByRole("button", { name: "Show all days" }).press("Enter");
  await expect(page.locator(".itinerary-list details[open]")).toHaveCount(6);
  await page
    .locator(".faq-list summary")
    .filter({ hasText: "Is airfare included in the package price?" })
    .click();
  await expect(
    page.getByText("Ask your planner to confirm which flights", {
      exact: false,
    }),
  ).toBeHidden();
  await page.getByRole("button", { name: "Next photo", exact: true }).click();
  await expect(page.locator(".gallery-controls")).toContainText("2 / 5");
  await page.getByRole("button", { name: "Open photo gallery" }).click();
  const gallery = page.getByRole("dialog", { name: "Trip photo gallery" });
  await expect(gallery).toBeVisible();
  await gallery.getByRole("button", { name: "Next gallery photo" }).click();
  await expect(gallery.locator('[aria-live="polite"]')).toHaveText("3 / 5");
  await page.keyboard.press("Escape");
  await expect(gallery).toBeHidden();
});

test("homepage carousel buttons move their rails", async ({ page }) => {
  await page.goto("/");
  for (const [button, rail] of [
    ["Next trip", ".trip-rail"],
    ["Next guest story", ".story-rail"],
  ]) {
    await page.getByRole("button", { name: button, exact: true }).click();
    await expect
      .poll(() => page.locator(rail).evaluate((el) => el.scrollLeft))
      .toBeGreaterThan(20);
  }
});

test("WhatsApp links on reference routes use the verified number and a message", async ({
  page,
}) => {
  for (const { route } of figmaRoutes) {
    await page.goto(route);
    const link = page.locator('a[href^="https://wa.me/"]').first();
    const href = await link.getAttribute("href");
    const url = new URL(href!);
    expect(url.pathname).toBe("/255784281316");
    expect(url.searchParams.get("text")).toBeTruthy();
  }
});

test("trip pagination preserves filters and navigates to further results", async ({
  page,
}) => {
  await page.goto("/safaris");
  const pagination = page.getByRole("navigation", {
    name: "Trip results pages",
  });
  await expect(page.locator(".trip-card")).toHaveCount(11);
  await pagination.getByRole("button", { name: "Next results page" }).click();
  await expect(
    pagination.getByRole("button", { name: "Results page 2" }),
  ).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".trip-card")).toHaveCount(11);
  await expect(page.locator(".trip-card h3").first()).toContainText(
    "River Crossing",
  );
  await page.getByRole("button", { name: "Kilimanjaro", exact: true }).click();
  await expect(pagination).toBeHidden();
  await expect(page.locator(".trip-card")).toHaveCount(trips.filter((trip) => trip.type === "Kilimanjaro").length);
});
