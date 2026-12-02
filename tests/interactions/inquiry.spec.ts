import { test, expect, type Page } from "@playwright/test";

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
  await page.getByLabel(/^Full name/).fill(data.name);
  await page.getByLabel(/^Email/).fill(data.email);
  await page.getByLabel(/^Country/).fill(data.country);
  await page.getByLabel("Trip notes").fill(data.message);
  await page.getByRole("checkbox").check();
}
async function capture(page: Page, state: string) {
  if (process.env.AUDIT_INTERACTION_SHOTS) {
    await page.screenshot({ path: test.info().outputPath(state + ".png"), animations: "disabled" });
  }
}
test("form blocks required and invalid email values", async ({ page }) => {
  await page.goto("/inquiry");
  const send = page.getByRole("button", { name: "Send my inquiry" });
  await send.click();
  await expect(page.locator("input[name=name]")).toBeFocused();
  await fill(page);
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
  await expect(page.getByLabel("Trip notes")).toHaveValue(data.message);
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
  await fill(page);
  const phone = page.getByLabel("Phone / WhatsApp");
  const arrival = page.getByLabel("Arrival date");
  const send = page.getByRole("button", { name: "Send my inquiry" });
  await expect(page.getByRole("button", { name: "Decrease children" })).toBeDisabled();
  await page.getByRole("button", { name: "Increase adults" }).click();
  await page.getByRole("button", { name: "Increase children" }).click();
  await expect(page.getByLabel("Adults", { exact: true })).toHaveValue("3");
  await expect(page.getByLabel("Children", { exact: true })).toHaveValue("1");
  await arrival.fill("2000-01-01");
  await send.click();
  await expect(arrival).toBeFocused();
  await arrival.fill("");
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
