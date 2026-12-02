import { expect, test, type Page } from "@playwright/test";
import { parseBookingDay, todayInArusha } from "../../lib/booking-date";
import { advanceInquiry, openInquiryDates } from "./inquiry-steps";

const widths = [320, 360, 375, 390, 414, 430];
const iso = (date: Date) => date.toISOString().slice(0, 10);
const dateLabel = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  dateStyle: "full",
});
const monthLabel = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});
const button = (page: Page, date: Date) =>
  page.getByRole("dialog").getByRole("button", { name: dateLabel.format(date), exact: true });

async function capture(page: Page, name: string, dialog = true) {
  if (!process.env.AUDIT_INTERACTION_SHOTS) return;
  const screenshot = test.info().outputPath(name + ".png");
  if (dialog) await page.getByRole("dialog").screenshot({ path: screenshot, animations: "disabled" });
  else await page.screenshot({ path: screenshot, animations: "disabled" });
}

async function fillInquiry(page: Page) {
  await page.getByLabel(/^Full name/).fill("Calendar Audit");
  await page.locator('input[name="email"]').fill("calendar@example.com");
  await page.getByLabel(/^Country/).fill("Tanzania");
  await page.getByRole("checkbox").check();
}

test("opens from the date field or icon, closes outside or with Escape, and restores focus", async ({ page }) => {
  await page.goto("/inquiry");
  await openInquiryDates(page);
  const field = page.getByLabel("Arrival date", { exact: true });
  const icon = page.getByRole("button", { name: "Open calendar", exact: true });
  const dialog = page.getByRole("dialog", { name: "Select your arrival day" });
  await field.scrollIntoViewIfNeeded();
  await capture(page, "calendar-closed", false);
  await field.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-booking-cell][tabindex="0"]')).toBeFocused();
  await capture(page, "calendar-open");
  await page.keyboard.press("Escape");
  await expect(field).toBeFocused();
  await icon.click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(2, 2);
  await expect(dialog).toBeHidden();
  await expect(icon).toBeFocused();
  await icon.focus();
  await icon.press("Enter");
  await dialog.getByRole("button", { name: "Close calendar" }).click();
  await expect(icon).toBeFocused();
});

test("enforces the Arusha minimum and sends the selected ISO day through the inquiry", async ({ page }) => {
  await page.goto("/inquiry");
  await openInquiryDates(page);
  const field = page.getByLabel("Arrival date", { exact: true });
  const minimum = (await field.getAttribute("min"))!;
  const current = new Date(minimum + "T00:00:00Z");
  const yesterday = new Date(Number(current) - 86_400_000);
  await expect(field).toHaveValue("");
  await page.getByRole("button", { name: "Open calendar" }).click();
  const calendar = page.getByRole("dialog");
  await expect(calendar.getByRole("button", { name: "Previous month" })).toBeDisabled();
  await expect(calendar.getByRole("button", { name: "Previous year" })).toBeDisabled();
  if ((await button(page, yesterday).count()) > 0) await expect(button(page, yesterday)).toBeDisabled();
  await button(page, current).click();
  await expect(field).toHaveValue(minimum);
  await page.getByRole("button", { name: "Open calendar" }).click();
  await expect(button(page, current).locator("..")).toHaveAttribute("aria-selected", "true");
  await capture(page, "calendar-selected-and-disabled");
  await button(page, current).click();
  await expect(calendar).toBeHidden();
  await expect(field).toHaveValue(minimum);

  await field.fill(iso(yesterday));
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(field).toBeFocused();
  expect(await field.evaluate((element) => (element as HTMLInputElement).validity.rangeUnderflow)).toBe(true);
  const future = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + 1, 15));
  await page.getByRole("button", { name: "Open calendar" }).click();
  await calendar.getByRole("button", { name: "Next month" }).click();
  await capture(page, "calendar-next-month");
  await calendar.getByRole("button", { name: "Previous month" }).click();
  await capture(page, "calendar-previous-month");
  await calendar.getByRole("button", { name: "Next month" }).click();
  await button(page, future).click();
  await expect(field).toHaveValue(iso(future));
  await advanceInquiry(page, 8);
  await fillInquiry(page);
  await page.route("**/api/inquiry", (route) => route.fulfill({ status: 201, json: { sent: true } }));
  const response = page.waitForResponse("**/api/inquiry");
  await page.getByRole("button", { name: "Send my inquiry" }).click();
  expect((await response).request().postDataJSON().arrival).toBe(iso(future));
  await expect(page.getByRole("status").filter({ hasText: "Your inquiry was sent" })).toBeVisible();
  await expect(field).toHaveValue(iso(future));
  await capture(page, "inquiry-date-success", false);
});

test("moves between December and January, and selects leap day with the keyboard", async ({ page }) => {
  await page.goto("/inquiry");
  await openInquiryDates(page);
  const field = page.getByLabel("Arrival date", { exact: true });
  const minimum = (await field.getAttribute("min"))!;
  const firstYear = Number(minimum.slice(0, 4));
  const firstMonth = Number(minimum.slice(5, 7)) - 1;
  const calendar = page.getByRole("dialog");
  const nextMonth = calendar.getByRole("button", { name: "Next month" });
  await page.getByRole("button", { name: "Open calendar" }).click();
  for (let i = firstMonth; i < 11; i++) await nextMonth.click();
  await expect(calendar.getByRole("grid")).toHaveAccessibleName("December " + firstYear);
  await nextMonth.click();
  await expect(calendar.getByRole("grid")).toHaveAccessibleName("January " + (firstYear + 1));
  await button(page, new Date(Date.UTC(firstYear + 1, 0, 1))).click();
  await expect(field).toHaveValue((firstYear + 1) + "-01-01");
  await page.getByRole("button", { name: "Open calendar" }).click();
  await button(page, new Date(Date.UTC(firstYear + 1, 0, 31))).click();
  await expect(field).toHaveValue((firstYear + 1) + "-01-31");
  let leap = firstYear + 1;
  while (new Date(Date.UTC(leap, 1, 29)).getUTCMonth() !== 1) leap++;
  await page.getByRole("button", { name: "Open calendar" }).click();
  for (let i = firstYear + 1; i < leap; i++) {
    await calendar.getByRole("button", { name: "Next year" }).click();
  }
  await nextMonth.click();
  const leapDay = button(page, new Date(Date.UTC(leap, 1, 29)));
  await expect(leapDay).toBeEnabled();
  await leapDay.press("ArrowLeft");
  await expect(button(page, new Date(Date.UTC(leap, 1, 28)))).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(leapDay).toBeFocused();
  await capture(page, "calendar-leap-day");
  await page.keyboard.press("Enter");
  await expect(field).toHaveValue(leap + "-02-29");
  await page.getByRole("button", { name: "Open calendar" }).click();
  await nextMonth.click();
  await nextMonth.click();
  await expect(calendar.getByRole("grid")).toHaveAccessibleName("April " + leap);
  await button(page, new Date(Date.UTC(leap, 3, 30))).click();
  await expect(field).toHaveValue(leap + "-04-30");
});

test("passes the planner's selected month to the inquiry and keeps the arrival day optional", async ({ page }) => {
  await page.goto("/");
  const month = page.getByLabel("Travel month", { exact: true });
  const startingYear = Number((await month.inputValue()).slice(0, 4));
  const quote = page.getByRole("link", { name: "Get free quote" }).first();
  await page.getByRole("button", { name: "Open month picker" }).click();
  const picker = page.getByRole("dialog", { name: "Select your travel month" });
  await picker.getByRole("button", { name: "Next year" }).click();
  await expect(picker.getByRole("grid")).toHaveAccessibleName(String(startingYear + 1));
  await capture(page, "planner-next-year");
  await picker.getByRole("button", { name: "February " + (startingYear + 1) }).click();
  await expect(month).toHaveValue((startingYear + 1) + "-02");
  await month.fill("2000-01");
  await page.getByRole("button", { name: "Luxury", exact: true }).click();
  await expect(month).toHaveValue((startingYear + 1) + "-02");
  await quote.click();
  await expect(page).toHaveURL(new RegExp("month=" + (startingYear + 1) + "-02"));
  await advanceInquiry(page, 3);
  await expect(page.getByRole("group", { name: "Travel month", exact: true })
    .getByRole("button", { name: "February", exact: true })).toHaveAttribute("aria-pressed", "true");
  await openInquiryDates(page);
  await expect(page.getByLabel("Arrival date", { exact: true })).toHaveValue("");
  await page.getByRole("button", { name: "Open calendar" }).click();
  await expect(page.getByRole("grid")).toHaveAccessibleName("February " + (startingYear + 1));
});

for (const width of widths) {
  test("touch date and month pickers stay in view at " + width + "px", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 720 }, hasTouch: true, isMobile: true, timezoneId: "America/Los_Angeles" });
    const page = await context.newPage();
    try {
      await page.goto("/inquiry");
      await openInquiryDates(page);
      const icon = page.getByRole("button", { name: "Open calendar" });
      const field = page.getByLabel("Arrival date", { exact: true });
      const value = (await field.getAttribute("min"))!;
      await icon.tap();
      const picker = page.getByRole("dialog");
      await expect(picker).toBeInViewport({ ratio: 0.99 });
      const next = picker.getByRole("button", { name: "Next month" });
      const bounds = (await next.boundingBox())!;
      expect(bounds.width).toBeGreaterThanOrEqual(24);
      expect(bounds.height).toBeGreaterThanOrEqual(24);
      const base = new Date(value + "T00:00:00Z");
      const future = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + 1, 1));
      await next.tap();
      await expect(picker.getByRole("grid")).toHaveAccessibleName(monthLabel.format(future));
      await capture(page, "calendar-touch-" + width);
      await button(page, future).tap();
      await expect(field).toHaveValue(iso(future));
      await expect(picker).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

      await page.goto("/");
      const trigger = page.getByRole("button", { name: "Open month picker" });
      await trigger.tap();
      const monthPicker = page.getByRole("dialog", { name: "Select your travel month" });
      await expect(monthPicker).toBeInViewport({ ratio: 0.99 });
      await monthPicker.getByRole("button", { name: "Next year" }).tap();
      await capture(page, "planner-touch-" + width);
      await monthPicker.getByRole("button", { name: /January/ }).tap();
      await expect(page.getByLabel("Travel month", { exact: true })).toHaveValue(/-01$/);
      await expect(monthPicker).toBeHidden();
    } finally {
      await context.close();
    }
  });
}

test("Arusha advances its booking day at local midnight", () => {
  expect(todayInArusha(new Date("2028-02-28T20:59:59Z"))).toBe("2028-02-28");
  expect(todayInArusha(new Date("2028-02-28T21:00:00Z"))).toBe("2028-02-29");
});

test("rejects invalid calendar dates and permits the full four-digit range", async ({ page }) => {
  expect(parseBookingDay("2027-02-29")).toBeNull();
  expect(parseBookingDay("2028-04-31")).toBeNull();
  expect(parseBookingDay("02/03/2028")).toBeNull();
  expect(parseBookingDay("10000-01-01")).toBeNull();
  await page.goto("/inquiry");
  await openInquiryDates(page);
  const field = page.getByLabel("Arrival date", { exact: true });
  await field.fill("9999-12-31");
  await expect(field).toHaveValue("9999-12-31");
  await page.getByRole("button", { name: "Open calendar" }).click();
  const picker = page.getByRole("dialog");
  await expect(picker.getByRole("button", { name: "Next month" })).toBeDisabled();
  await expect(picker.getByRole("button", { name: "Next year" })).toBeDisabled();
  await button(page, new Date("9999-12-31T00:00:00Z")).click();
  await expect(field).toHaveValue("9999-12-31");
});
