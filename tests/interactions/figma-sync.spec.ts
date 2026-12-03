import { expect, test } from "@playwright/test";

test("Serengeti guide connects the route, seasonal guidance, and inquiry", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/destinations/serengeti");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("National Park Safari");
  const comparison = page.getByRole("table", { name: "Serengeti vs other Tanzania safari parks" });
  await expect(comparison.getByRole("row")).toHaveCount(7);
  await expect(comparison.getByRole("link", { name: "Tarangire" })).toHaveAttribute("href", "/destinations/tarangire");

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
