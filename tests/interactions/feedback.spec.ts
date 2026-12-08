import { expect, test, type Locator } from "@playwright/test";

async function capture(control: Locator, state: string) {
  if (process.env.AUDIT_INTERACTION_SHOTS) {
    await control.screenshot({ path: test.info().outputPath(state + ".png"), animations: "disabled" });
  }
}

const background = (control: Locator) =>
  control.evaluate((element) => getComputedStyle(element).backgroundColor);

const dimensions = (control: Locator) =>
  control.evaluate((element) => [(element as HTMLElement).offsetWidth, (element as HTMLElement).offsetHeight]);

test("primary and planner buttons keep their size and give mouse and keyboard feedback", async ({ page }) => {
  await page.goto("/");
  const planner = page.locator(".planner");
  const quote = planner.getByRole("link", { name: "Get free quote" });
  await quote.scrollIntoViewIfNeeded();
  const size = await dimensions(quote);
  const initial = await background(quote);
  await capture(quote, "quote-default");
  await quote.hover();
  expect(await background(quote)).not.toBe(initial);
  expect(await dimensions(quote)).toEqual(size);
  await capture(quote, "quote-hover");
  const next = planner.getByRole("button", { name: "Increase days" });
  const before = await background(next);
  await next.hover();
  expect(await background(next)).not.toBe(before);
  await page.mouse.down();
  expect(await next.evaluate((el) => el.matches(":active"))).toBe(true);
  await capture(next, "stepper-pressed");
  await page.mouse.up();
  await expect(planner.getByLabel("Days", { exact: true })).toHaveText("5");
  await planner.getByRole("button", { name: "Decrease days" }).click();
  await page.keyboard.press("Tab");
  await expect(next).toBeFocused();
  await expect(next).toHaveCSS("outline-style", "solid");
  await capture(next, "stepper-focus");
  for (let i = 0; i < 3; i++) {
    await planner.getByRole("button", { name: "Decrease days" }).click();
  }
  const decrease = planner.getByRole("button", { name: "Decrease days" });
  await expect(decrease).toBeDisabled();
  await capture(decrease, "stepper-disabled");
});

test("homepage FAQ cards keep their dark styling on hover and press", async ({ page }) => {
  await page.setViewportSize({ width: 567, height: 1065 });
  await page.goto("/#faq");
  const faq = page.locator(".home-faq");
  for (const question of ["When should I go?", "What does it cost?", "Can I add Zanzibar?"]) {
    const card = faq.locator("details").filter({ has: page.locator("summary", { hasText: question }) });
    const summary = card.locator("summary");
    const initial = await background(card);
    await summary.hover();
    await expect(card).not.toHaveCSS("background-color", initial);
    await expect(summary).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(summary).toHaveCSS("color", "rgb(255, 255, 255)");
    await page.mouse.down();
    try {
      await expect(summary).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(summary).toHaveCSS("color", "rgb(255, 255, 255)");
    } finally {
      await page.mouse.up();
    }
    await expect(card).toHaveJSProperty("open", false);
    await summary.press("Enter");
    await expect(card).toHaveJSProperty("open", true);
  }
});

test("desktop navigation option and footer links show feedback and lead to their destinations", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".home-hero")).toHaveAttribute("data-hero-settled", "");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const toggle = nav.getByRole("button", { name: "Destinations menu" });
  const item = nav.locator(".nav-item").filter({ has: page.getByRole("button", { name: "Destinations menu" }) });
  const label = item.getByRole("link", { name: "Destinations", exact: true });
  await capture(toggle, "nav-closed");
  await label.hover();
  const highlight = await background(item);
  expect(highlight).not.toBe("rgba(0, 0, 0, 0)");
  await toggle.hover();
  await expect(item).toHaveCSS("background-color", highlight);
  await expect(toggle).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await page.mouse.down();
  try {
    await expect(toggle).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  } finally {
    await page.mouse.up();
  }
  const panel = item.locator(".nav-popover");
  expect(await panel.evaluate((element) => {
    const panelBounds = element.getBoundingClientRect();
    const triggerBounds = element.parentElement!.getBoundingClientRect();
    return Math.abs((panelBounds.left + panelBounds.width / 2) - (triggerBounds.left + triggerBounds.width / 2));
  })).toBeLessThan(1);
  const option = nav.getByRole("link", { name: "Serengeti", exact: true });
  const initial = await background(option);
  await option.hover();
  expect(await background(option)).not.toBe(initial);
  await capture(option, "navigation-option-hover");
  await option.click();
  await expect(page).toHaveURL(/\/destinations\/serengeti$/);
  const footer = page.getByRole("contentinfo");
  const footerLink = footer.getByRole("link", { name: "Northern circuit", exact: true });
  await footerLink.scrollIntoViewIfNeeded();
  const footerBackground = await background(footerLink);
  await capture(footerLink, "footer-link-default");
  await footerLink.hover();
  await expect(footerLink).not.toHaveCSS("background-color", footerBackground);
  await expect(footerLink).toHaveCSS("text-decoration-line", "none");
  await capture(footerLink, "footer-link-hover");
  await footerLink.click();
  await expect(page).toHaveURL(/type=Northern/);
  await expect(page.getByRole("button", { name: "Northern circuit", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("destination and safari card hover keeps dimensions stable before opening the correct route", async ({ page }) => {
  await page.goto("/destinations");
  const tile = page.locator(".tile").first();
  const size = await dimensions(tile);
  const circle = tile.locator(".circle");
  await tile.scrollIntoViewIfNeeded();
  const initial = await background(circle);
  await capture(tile, "destination-default");
  await tile.hover();
  expect(await background(circle)).not.toBe(initial);
  expect(await dimensions(tile)).toEqual(size);
  await capture(tile, "destination-hover");
  await tile.click();
  await expect(page).toHaveURL(/\/destinations\/serengeti$/);
  await page.goto("/safaris");
  const photo = page.locator(".trip-photo").first();
  const path = (await photo.getAttribute("href"))!;
  await photo.scrollIntoViewIfNeeded();
  await capture(photo, "safari-default");
  await photo.hover();
  await expect(photo.locator(":scope > img")).toHaveCSS("filter", "brightness(0.96)");
  await capture(photo, "safari-hover");
  await photo.click();
  await expect(page).toHaveURL(path);
});

test("day trip ideas highlight on hover and keyboard focus without shifting", async ({ page }) => {
  await page.goto("/day-trips#from-arusha");
  const card = page.locator("#from-arusha .fact-card").first();
  const link = card.getByRole("link", { name: "Explore the park" });
  const initial = await background(card);
  const size = await dimensions(card);

  await link.hover();
  await expect(card).not.toHaveCSS("background-color", initial);
  await expect(link).toHaveCSS("text-decoration-line", "none");
  expect(await dimensions(card)).toEqual(size);

  await page.getByRole("heading", { name: "Make the most of a free day" }).hover();
  await expect(card).toHaveCSS("background-color", initial);
  await link.focus();
  await expect(link).toHaveCSS("outline-style", "solid");
  await expect(card).not.toHaveCSS("background-color", initial);
  expect(await dimensions(card)).toEqual(size);
});

test("catalog resets incompatible filters and follows filter links on the same route", async ({ page }) => {
  await page.goto("/safaris?type=Northern%20circuit");
  await expect(page.getByRole("button", { name: "Northern circuit", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("contentinfo").getByRole("link", { name: "Southern circuit", exact: true }).click();
  await expect(page).toHaveURL(/type=Southern/);
  await expect(page.getByRole("button", { name: "Southern circuit", exact: true })).toHaveAttribute("aria-pressed", "true");
  const type = page.getByLabel("Trip type", { exact: true });
  await capture(type, "filter-default");
  await type.selectOption("Kilimanjaro");
  await page.getByLabel("Duration", { exact: true }).selectOption("1–3 days");
  await capture(type, "filter-selected");
  await expect(page.getByText("No trips match these filters.")).toBeVisible();
  const clear = page.getByRole("button", { name: "Clear filters" });
  await capture(clear, "filter-reset");
  await clear.click();
  await expect(type).toHaveValue("All trips");
  await expect(page.locator(".trip-card")).not.toHaveCount(0);
});

test("guest stories center when they fit and scroll when they overflow", async ({ page }) => {
  await page.setViewportSize({ width: 2048, height: 1080 });
  await page.goto("/");
  const rail = page.locator(".story-rail");
  const controls = page.locator(".story-controls");
  const next = page.getByRole("button", { name: "Next guest story", exact: true });
  const fits = () => rail.evaluate((element) => element.scrollWidth - element.clientWidth <= 2);
  expect(await fits()).toBe(true);
  await expect(controls).toBeHidden();
  const gutters = await rail.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return [
      element.firstElementChild!.getBoundingClientRect().left - bounds.left,
      bounds.right - element.lastElementChild!.getBoundingClientRect().right,
    ];
  });
  expect(gutters[0]).toBeGreaterThan(0);
  expect(gutters[0]).toBeCloseTo(gutters[1]);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await fits()).toBe(false);
  await expect(controls).toBeVisible();
  await expect(next).toBeEnabled();
  await next.click();
  await expect.poll(() => rail.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  await rail.press("End");
  await expect(rail.locator(".story").last()).toBeInViewport({ ratio: 1 });
  await rail.press("Home");
  await expect(rail.locator(".story").first()).toBeInViewport({ ratio: 1 });
});
