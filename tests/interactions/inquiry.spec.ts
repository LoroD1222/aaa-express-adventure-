import { test, expect, type Page } from "@playwright/test";
import { callingRegions } from "../../lib/calling-codes";
import { todayInArusha } from "../../lib/booking-date";
import { advanceInquiry, openInquiryDates } from "./inquiry-steps";

const data = {
  submissionId: "5c584183-f8e0-40ab-b96b-27aa73e3225d",
  name: "Playwright Test",
  email: "traveller@example.com",
  phone: "",
  country: "Tanzania",
  type: "Wildlife safari",
  arrival: "",
  days: 4,
  adults: 2,
  children: 0,
  lodge: "Mid-range",
  message: "Synthetic inquiry",
  website: "",
  consent: true,
};
async function fill(page: Page) {
  await advanceInquiry(page, 7);
  await page.getByRole("textbox", { name: "Trip notes", exact: true }).fill(data.message);
  await advanceInquiry(page, 8);
  await fillContact(page);
}
async function fillContact(page: Page) {
  await page.getByLabel(/^Full name/).fill(data.name);
  await page.getByLabel(/^Email/).fill(data.email);
  await page.getByLabel(/^Country/).fill(data.country);
  await page.getByRole("checkbox").check();
}
async function capture(page: Page, state: string) {
  if (process.env.AUDIT_INTERACTION_SHOTS) {
    await page.screenshot({ path: test.info().outputPath(state + ".png"), animations: "disabled" });
  }
}
test("form blocks required and invalid email values", async ({ page }) => {
  await page.goto("/inquiry");
  await advanceInquiry(page, 8);
  const send = page.getByRole("button", { name: "Send my inquiry" });
  await send.click();
  await expect(page.getByLabel(/^Full name/)).toBeFocused();
  await fillContact(page);
  const email = page.getByLabel(/^Email/);
  await email.fill("invalid");
  await send.click();
  await expect(email).toBeFocused();
  expect(
    await email.evaluate(
      (el) => (el as HTMLInputElement).validity.typeMismatch,
    ),
  ).toBe(true);
});
test("the calling code picker has flagged countries and supports keyboard selection", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/inquiry?trip=kilimanjaro-machame");
  await advanceInquiry(page, 8);
  const form = page.getByRole("form", { name: "Book your Tanzania trip" });
  await expect(form.getByLabel(/^Last name/)).toHaveCount(0);
  await expect(form.getByRole("button", { name: "Phone", exact: true })).toHaveCount(0);
  const picker = form.getByRole("button", { name: /^Calling code/ });
  await picker.click();
  const panel = await form.getByRole("dialog", { name: "Choose a calling code" }).boundingBox();
  expect(panel!.x).toBeGreaterThanOrEqual(0);
  expect(panel!.x + panel!.width).toBeLessThanOrEqual(320);
  const list = form.getByRole("listbox", { name: "Country calling codes" });
  await expect(list.getByRole("option")).toHaveCount(callingRegions.length);
  const tanzania = list.getByRole("option", { name: "Tanzania +255", exact: true });
  await expect(tanzania.locator(".calling-code-flag")).toHaveCSS("background-image", /calling-flags\.webp/);
  const search = form.getByRole("combobox", { name: "Search country or calling code" });
  await expect(search).toBeFocused();
  await search.fill("+1");
  await expect(list.getByRole("option", { name: "United States +1", exact: true })).toBeAttached();
  await expect(list.getByRole("option", { name: "Canada +1", exact: true })).toBeAttached();
  await search.fill("Zimbabwe");
  await search.press("Enter");
  await expect(picker).toHaveAccessibleName("Calling code, Zimbabwe +263");
  await expect(picker.locator(".calling-code-flag")).toBeVisible();
  await expect(picker).toBeFocused();
  await picker.click();
  await search.press("Escape");
  await expect(list).toHaveCount(0);
  await expect(picker).toBeFocused();
});

test("form waits for delivery confirmation and preserves the details on failure", async ({
  page,
}) => {
  let attempts = 0;
  let submissionId = "";
  await page.route("**/api/inquiry", async (route) => {
    const payload = route.request().postDataJSON();
    expect(payload.email).toBe(data.email);
    attempts++;
    if (attempts === 1) {
      submissionId = payload.submissionId;
      await route.fulfill({
        status: 502,
        json: { message: "Email delivery unavailable." },
      });
      return;
    }
    expect(payload.submissionId).toBe(submissionId);
    await route.fulfill({ status: 201, json: { sent: true } });
  });
  await page.goto("/inquiry");
  await fill(page);
  await page.getByRole("button", { name: "Send my inquiry" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "Email delivery unavailable",
  );
  await capture(page, "inquiry-delivery-error");
  await expect(page.locator(".inquiry-review")).toContainText(data.message);
  await page.getByRole("button", { name: "Send my inquiry" }).click();
  await expect(page.locator("form").getByRole("status")).toContainText(
    "Your inquiry was sent",
  );
  await expect(
    page.getByRole("button", { name: "Inquiry sent" }),
  ).toBeDisabled();
  await capture(page, "inquiry-delivery-success");
});
test("server validates requests and rejects the honeypot", async ({
  request,
}) => {
  const invalid = await request.post("/api/inquiry", {
    data: { ...data, email: "invalid" },
  });
  expect(invalid.status()).toBe(422);
  expect((await invalid.json()).fields.email).toBeTruthy();
  const bot = await request.post("/api/inquiry", {
    data: { ...data, website: "https://example.com" },
  });
  expect(bot.status()).toBe(400);
  const crossOrigin = await request.post("/api/inquiry", {
    headers: { origin: "https://example.com" },
    data,
  });
  expect(crossOrigin.status()).toBe(403);
  const localDay = todayInArusha();
  const dayAfter = new Date(Date.parse(localDay + "T00:00:00Z") + 86_400_000).toISOString().slice(0, 10);
  const backwards = await request.post("/api/inquiry", {
    data: {
      ...data,
      arrival: dayAfter,
      planning: { experiences: ["Wildlife safari"], timing: "Specific dates", departure: localDay, durations: [], contact: "Email" },
    },
  });
  expect(backwards.status()).toBe(422);
  expect((await backwards.json()).fields.departure).toBeTruthy();
});

test("inquiry validates phone and date and shows a single in-flight submission", async ({
  page,
}) => {
  let requests = 0;
  let accept!: () => void;
  const pending = new Promise<void>((resolve) => {
    accept = resolve;
  });
  await page.route("**/api/inquiry", async (route) => {
    requests++;
    expect(route.request().postDataJSON()).toMatchObject({ adults: 3, children: 1 });
    await pending;
    await route.fulfill({ status: 201, json: { sent: true } });
  });
  await page.goto("/inquiry");
  await advanceInquiry(page, 2);
  await expect(page.getByRole("button", { name: "Decrease children" })).toBeDisabled();
  await page.getByRole("button", { name: "Increase adults" }).click();
  await page.getByRole("button", { name: "Increase children" }).click();
  await expect(page.getByLabel("Adults", { exact: true })).toHaveValue("3");
  await expect(page.getByLabel("Children", { exact: true })).toHaveValue("1");
  await openInquiryDates(page);
  const arrival = page.getByLabel("Arrival date", { exact: true });
  await arrival.fill("2000-01-01");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(arrival).toBeFocused();
  await page.getByRole("button", { name: "Flexible", exact: true }).click();
  await fill(page);
  const phone = page.getByLabel("Phone / WhatsApp");
  const send = page.getByRole("button", { name: "Send my inquiry" });
  await phone.fill("invalid");
  await send.click();
  await expect(phone).toHaveAttribute("aria-invalid", "true");
  expect(requests).toBe(0);
  await phone.fill("+255784281316");
  try {
    await send.click();
    await expect(page.locator("form")).toHaveAttribute("aria-busy", "true");
    await expect(page.getByRole("button", { name: "Sending…" })).toBeDisabled();
    await expect.poll(() => requests).toBe(1);
    await capture(page, "inquiry-delivery-loading");
  } finally {
    accept();
  }
  await expect(
    page.getByRole("button", { name: "Inquiry sent" }),
  ).toBeDisabled();
});

test("the eight-step inquiry retains answers, supports review edits and submits a combined journey", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/inquiry");
  const form = page.getByRole("form", { name: "Book your Tanzania trip" });
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
  const experiencePhotos = form.getByRole("group", { name: "Trip type", exact: true }).locator("img");
  await expect(experiencePhotos).toHaveCount(4);
  expect(await experiencePhotos.evaluateAll((images) => images.map((image) => image.getAttribute("src")))).toEqual([
    "/inquiry/safari.jpg", "/inquiry/kilimanjaro.jpg", "/inquiry/zanzibar.jpg", "/inquiry/other.jpg",
  ]);
  const safari = form.getByRole("button", { name: "Wildlife safari", exact: true });
  await safari.click();
  await form.getByRole("button", { name: "Next", exact: true }).click();
  await expect(form.getByText(/Choose at least one experience/)).toBeVisible();
  await safari.click();
  await form.getByRole("button", { name: "Kilimanjaro trek", exact: true }).click();
  const otherTours = form.getByRole("button", { name: "Other tours", exact: true });
  await otherTours.click();
  await expect(otherTours).toHaveAttribute("aria-expanded", "true");
  const dayTrip = form.getByRole("button", { name: "Day trip", exact: true });
  await dayTrip.click();
  await expect(dayTrip).toHaveAttribute("aria-pressed", "true");
  await dayTrip.click();
  await otherTours.click();
  await expect(dayTrip).toBeHidden();
  await advanceInquiry(page, 2);
  await expect(form.getByRole("heading", { name: "Travelers", exact: true })).toBeFocused();
  const travelerPhotos = form.getByRole("group", { name: "Travel group", exact: true }).locator("img");
  await expect(travelerPhotos).toHaveCount(4);
  expect(await travelerPhotos.evaluateAll((images) => images.map((image) => image.getAttribute("src")))).toEqual([
    "/inquiry/solo.jpg", "/inquiry/partner.jpg", "/inquiry/family.jpg", "/inquiry/group.jpg",
  ]);
  await form.getByRole("button", { name: "Solo", exact: true }).click();
  await expect(form.getByRole("spinbutton", { name: "Adults", exact: true })).toHaveValue("1");
  await form.getByRole("button", { name: "Couple", exact: true }).click();
  await expect(form.getByRole("spinbutton", { name: "Adults", exact: true })).toHaveValue("2");
  await form.getByRole("button", { name: "Family", exact: true }).click();
  await form.getByRole("button", { name: "Increase children", exact: true }).click();
  await form.getByRole("button", { name: "Back", exact: true }).click();
  await expect(form.getByRole("button", { name: "Kilimanjaro trek", exact: true })).toHaveAttribute("aria-pressed", "true");
  await openInquiryDates(page);
  const arrival = form.getByLabel("Arrival date", { exact: true });
  const earliest = new Date((await arrival.getAttribute("min")) + "T00:00:00Z");
  const date = (days: number) => new Date(earliest.getTime() + days * 86_400_000).toISOString().slice(0, 10);
  await arrival.fill(date(20));
  const departure = form.getByLabel("Departure date (optional)", { exact: true });
  await departure.fill(date(19));
  await form.getByRole("button", { name: "Next", exact: true }).click();
  await expect(departure).toBeFocused();
  await departure.fill(date(30));
  await form.getByRole("group", { name: "Date flexibility" }).getByRole("button", { name: "± 3 days", exact: true }).click();
  await advanceInquiry(page, 4);
  await form.getByRole("group", { name: "Wildlife safari duration" }).getByRole("button", { name: /^4–6 days/ }).click();
  await form.getByRole("group", { name: "Kilimanjaro trek duration" }).getByRole("button", { name: /^6 days/ }).click();
  await expect(form.getByLabel("Number of days")).toHaveValue("10");
  await form.getByLabel("Number of days").fill("11");
  await advanceInquiry(page, 5);
  await form.getByRole("button", { name: "Private climb", exact: true }).click();
  await advanceInquiry(page, 6);
  await form.getByRole("button", { name: "Enter an amount", exact: true }).click();
  await form.getByLabel("Budget per person in USD (optional)").fill("1800");
  await advanceInquiry(page, 7);
  await form.getByRole("textbox", { name: "Trip notes", exact: true }).fill("Celebrate a birthday on safari.");
  await advanceInquiry(page, 8);
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "8");
  await expect(form.locator(".inquiry-review")).toContainText("Wildlife safari, Kilimanjaro trek");
  await form.getByLabel(/^Full name/).fill(data.name);
  await form.getByRole("button", { name: "Edit budget", exact: true }).click();
  await form.getByLabel("Budget per person in USD (optional)").fill("2100");
  await form.getByRole("button", { name: "Review answers", exact: true }).click();
  await expect(form.locator(".inquiry-review")).toContainText(/2,100/);
  await expect(form.getByLabel(/^Full name/)).toHaveValue(data.name);
  await form.getByLabel(/^Email/).fill(data.email);
  await form.getByLabel(/^Country/).fill(data.country);
  await form.getByRole("button", { name: "WhatsApp", exact: true }).click();
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Send my inquiry" }).click();
  await expect(form.getByLabel("Phone / WhatsApp")).toBeFocused();
  await form.getByRole("button", { name: /^Calling code/ }).click();
  const countrySearch = form.getByRole("combobox", { name: "Search country or calling code" });
  await countrySearch.fill("United States");
  await countrySearch.press("Enter");
  await form.getByLabel("Phone / WhatsApp").fill("2025550123");
  await capture(page, "wizard-review");
  await page.route("**/api/inquiry", (route) => route.fulfill({ status: 201, json: { sent: true } }));
  const response = page.waitForResponse("**/api/inquiry");
  await form.getByRole("button", { name: "Send my inquiry" }).click();
  expect((await response).request().postDataJSON()).toMatchObject({
    name: data.name, phone: "+1 2025550123", arrival: date(20), days: 11,
    adults: 2, children: 1, message: "Celebrate a birthday on safari.",
    planning: {
      experiences: ["Wildlife safari", "Kilimanjaro trek"], party: "Family", departure: date(30),
      flexibility: 3, climb: "Private climb", budget: 2100, contact: "WhatsApp",
      durations: [{ experience: "Wildlife safari", days: "4–6 days" }, { experience: "Kilimanjaro trek", days: "6 days" }],
    },
  });
  await expect(form.getByRole("status")).toContainText("Your inquiry was sent");
});

test("year and month choices and a budget range carry through to the review", async ({ page }) => {
  await page.goto("/inquiry");
  await advanceInquiry(page, 3);
  const form = page.getByRole("form", { name: "Book your Tanzania trip" });
  const nextYear = Number(todayInArusha().slice(0, 4)) + 1;
  await form.getByRole("button", { name: String(nextYear), exact: true }).click();
  await form.getByRole("button", { name: "Next", exact: true }).click();
  await expect(form.getByText("Choose a travel month.", { exact: true })).toBeVisible();
  const dates = form.getByRole("group", { name: "Travel month", exact: true });
  await expect(dates.getByRole("button")).toHaveCount(12);
  await dates.getByRole("button", { name: "August", exact: true }).click();
  await expect(dates.getByRole("button", { name: "August", exact: true })).toHaveAttribute("aria-pressed", "true");
  await capture(page, "planned-month");
  await advanceInquiry(page, 6);
  await form.getByRole("button", { name: "$2,500–$4,000", exact: true }).click();
  await advanceInquiry(page, 8);
  await expect(form.locator(".inquiry-review")).toContainText("August " + nextYear);
  await expect(form.locator(".inquiry-review")).toContainText("$2,500–$4,000 USD per person");
  await fillContact(page);
  await page.route("**/api/inquiry", (route) => route.fulfill({ status: 201, json: { sent: true } }));
  const response = page.waitForResponse("**/api/inquiry");
  await form.getByRole("button", { name: "Send my inquiry" }).click();
  expect((await response).request().postDataJSON()).toMatchObject({
    arrival: "",
    planning: { timing: "August " + nextYear, budgetRange: "$2,500–$4,000" },
  });
});
