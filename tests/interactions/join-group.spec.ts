import { test, expect } from "@playwright/test";

test("Join Group opens from the mobile menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Join Group" }).click();
  await expect(page).toHaveURL(/\/join-group$/);
  await expect(page.getByRole("heading", { name: "Upcoming group departures" })).toBeVisible();
});

test("group enquiries require email or WhatsApp", async ({ request, baseURL }) => {
  const response = await request.post("/api/inquiry", { headers: { origin: new URL(baseURL!).origin }, data: {
    kind: "group", departureId: "test", submissionId: crypto.randomUUID(),
    name: "Example traveller", email: "", phone: "", adults: 2, preferredDate: "",
    flexible: false, country: "", notes: "", website: "",
  } });
  expect(response.status()).toBe(422);
  expect((await response.json()).fields.email).toBeTruthy();
});

test("Join Group exposes its canonical URL and shares the page's trek photo", async ({ page }) => {
  await page.goto("/join-group");
  await expect(page).toHaveTitle(/Kilimanjaro Climbs & Safaris/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.aaaexpressadventure.com/join-group");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /marangu-trekkers\.webp$/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  await page.getByRole("link", { name: "View group dates" }).click();
  await expect(page).toHaveURL(/#group-departures$/);
});
