import { expect, test } from "@playwright/test";
import { destinations } from "../../lib/site";

test("Serengeti guide connects the route, seasonal guidance, and inquiry", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/destinations/serengeti");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("National Park Safari");
  await page.getByRole("link", { name: "What to see", exact: true }).click();
  await expect(page).toHaveURL(/#what-to-see$/);
  await expect(page.getByRole("region", { name: "What to see in Serengeti" }).locator("dt").first()).toBeVisible();
  const comparison = page.getByRole("table", { name: "Serengeti vs other Tanzania safari parks" });
  await expect(comparison.getByRole("row")).toHaveCount(7);
  await expect(comparison.getByRole("link", { name: "Tarangire" })).toHaveAttribute("href", "/destinations/tarangire");
  await expect(comparison.getByRole("link", { name: "Mikumi" })).toHaveAttribute("href", "/destinations/mikumi");

  const tarangire = comparison.locator("summary").filter({ hasText: "Elephants, baobabs and seasonal wildlife" });
  const tarangireDetails = comparison.getByText(/^Follow the Tarangire River/);
  await expect(tarangireDetails).toBeHidden();
  await tarangire.press("Enter");
  await expect(tarangireDetails).toBeVisible();
  await comparison.locator("summary").filter({ hasText: "Crater scenery and concentrated wildlife" }).click();
  await expect(comparison.getByText(/^Descend from the forested rim/)).toBeVisible();
  await expect(tarangireDetails).toBeHidden();

  await page.getByRole("link", { name: "Home of the Great Migration" }).click();
  await expect(page).toHaveURL(/#migration$/);
  const migrationGuide = page.getByText("Read our Migration Guide", { exact: false });
  await migrationGuide.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("July to October", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore the Mara River crossing safari" })).toHaveAttribute(
    "href", "/safaris/northern-serengeti-river-crossing-safari"
  );

  await page.getByText("Where to stay in Serengeti guide", { exact: false }).click();
  await expect(page.getByRole("link", { name: "Ask our Arusha team about accommodation" })).toBeVisible();
  await page.locator("#faq summary").filter({ hasText: "What animals can I see in Serengeti?" }).click();
  await expect(page.getByText(/Lions, elephants, giraffes/)).toBeVisible();
  await page.getByRole("link", { name: "Plan your Serengeti safari" }).click();
  await expect(page).toHaveURL(/\/inquiry\?parks=Serengeti(%20|\+)National(%20|\+)Park/);
});

test("every destination uses the shared guide with its own map, comparison and inquiry", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });

  for (const destination of destinations.filter(({ slug }) => slug !== "serengeti")) {
    await page.goto("/destinations/" + destination.slug);
    const guide = page.locator(".destination-guide");
    await expect(guide).toHaveAttribute("data-destination", destination.slug);
    await expect(guide.getByRole("heading", { name: "About " + destination.name })).toBeVisible();
    await expect(guide.getByRole("img", { name: "Illustrated map of Tanzania showing " + destination.name })).toBeVisible();
    const sights = guide.getByRole("region", { name: /^What to see/ });
    await expect(sights.locator("dt").first()).toBeVisible();
    await expect(sights.locator("dd").first()).not.toBeEmpty();

    const current = guide.locator("tr[data-current]");
    await expect(current.getByRole("rowheader")).toHaveText(destination.short);
    await current.locator("summary").press("Enter");
    await expect(current.locator("details > p")).toHaveText(destination.detail);
    await expect(current.locator("details > p")).toBeVisible();
    await expect(guide.locator("#best-time article")).toHaveCount(4);

    const booking = page.locator('[data-section="plan-your-trip"]').getByRole("link", { name: /Plan your/ });
    const inquiry = new URL((await booking.getAttribute("href")) ?? "", page.url());
    expect(inquiry.pathname).toBe("/inquiry");
    expect(inquiry.searchParams.get("parks")).toBe(destination.name);

    if (destination.slug === "zanzibar") {
      await expect(page.getByRole("heading", { name: "Safaris from Zanzibar" })).toBeVisible();
      expect(inquiry.searchParams.get("type")).toBe("Beach holiday");
    }
  }
});

test("the river-crossing price and navigation lead into the correct itinerary", async ({ page }) => {
  await page.goto("/safaris/northern-serengeti-river-crossing-safari");
  const hero = page.locator('[data-section="hero"]');
  await expect(hero.getByText("$1,732")).toBeVisible();
  const sectionNav = page.getByRole("navigation", { name: "Trip sections" });
  await sectionNav.getByRole("link", { name: "Exclusions" }).click();
  await expect(page).toHaveURL(/#exclusions$/);
  await expect(page.locator("#exclusions")).toContainText("written quote");
  await sectionNav.getByRole("link", { name: "Itinerary" }).click();
  await expect(page).toHaveURL(/#itinerary$/);
  await expect(page.getByRole("button", { name: "Show full route" })).toBeVisible();
  await page.locator('[data-section="trip-navigation"]').getByRole("link", { name: "Start planning" }).click();
  await expect(page).toHaveURL(/\/inquiry\?trip=northern-serengeti-river-crossing-safari$/);
});
