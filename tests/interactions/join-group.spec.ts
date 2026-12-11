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

test("the departure year filter includes every scheduled start year", async ({ page }) => {
  await page.goto("/join-group");
  const dates = page.locator(".group-card time");
  const startYears = () => dates.evaluateAll(times => times.map(time => time.getAttribute("datetime")!.slice(0, 4)));
  const initial = await startYears();
  const filter = page.getByRole("combobox", { name: "Departure year" });
  if (!initial.length) {
    await expect(filter).toHaveCount(0);
    await expect(page.getByText("New group dates are being planned.")).toBeVisible();
    return;
  }
  const years = [...new Set(initial)].sort();
  await expect(filter).toHaveValue("");
  await expect(filter.locator("option")).toHaveText(["All years", ...years]);
  for (const year of years) {
    await filter.selectOption(year);
    await expect.poll(startYears).toEqual(initial.filter(value => value === year));
  }
  await filter.selectOption("");
  await expect.poll(startYears).toEqual(initial);
});
