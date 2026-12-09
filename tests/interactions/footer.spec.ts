import { expect, test } from "@playwright/test";
import { email, maps, mobile, origin, tato, whatsapp } from "../../lib/site";

test("footer links use the verified business destinations", async ({ page }) => {
  await page.goto("/destinations");
  const footer = page.getByRole("contentinfo");
  const internal = {
    "AAA Express Adventure home": "/",
    "Northern circuit": "/safaris?type=Northern%20circuit",
    "Southern circuit": "/safaris?type=Southern%20circuit",
    "Kilimanjaro routes": "/kilimanjaro",
    "Beach holidays": "/destinations/zanzibar",
    "Day trips": "/day-trips",
    "About us": "/about",
    "Our guides": "/about#guides",
    Reviews: "/reviews",
    FAQs: "/#faq",
    Privacy: "/privacy",
  };
  for (const [name, href] of Object.entries(internal)) {
    await expect(footer.getByRole("link", { name, exact: true })).toHaveAttribute(
      "href",
      href,
    );
    const response = await page.request.get(href.split("#")[0]);
    expect(response.ok(), href).toBe(true);
  }
  await expect(footer.getByRole("link", { name: "Video credits", exact: true })).toHaveCount(0);

  const external = [
    ["WhatsApp " + mobile, whatsapp()],
    ["Visit KKKT Building, Suite 4, India Street, Arusha", maps],
    ["We’re here · Arusha India Street, Arusha 23101", maps],
    ["Partner with us", origin + "/tanzania-tourism-investment-partnership/"],
    ["Member of the Tanzania Association of Tour Operators", tato],
    ["Website by Safari Digital", "https://www.safaridigital.co.tz/"],
    ["Facebook", "https://www.facebook.com/AaaExpressAdventureLtd"],
    ["Instagram", "https://www.instagram.com/aaaexpressadventureltd/"],
    ["LinkedIn", "https://www.linkedin.com/company/aaa-express-adventure-ltd/posts/?feedView=all"],
  ];
  for (const [name, href] of external) {
    const link = footer.getByRole("link", { name, exact: true });
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /\bnoopener\b/);
  }
  await expect(footer.getByRole("link", { name: /^Office/ })).toHaveAttribute(
    "href",
    "tel:+255272545823",
  );
  await expect(footer.getByRole("link", { name: "Email", exact: true })).toHaveAttribute(
    "href",
    "mailto:" + email,
  );
});

test("footer social links change color without underlining or shifting", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");

  for (const name of ["Facebook", "Instagram", "LinkedIn"]) {
    const link = footer.getByRole("link", { name, exact: true });
    await link.scrollIntoViewIfNeeded();
    const initialBackground = await link.evaluate((el) => getComputedStyle(el).backgroundColor);
    const initialBounds = await link.boundingBox();
    await link.hover();
    await expect(link).not.toHaveCSS("background-color", initialBackground);
    await expect(link).toHaveCSS("text-decoration-line", "none");
    expect(await link.boundingBox()).toEqual(initialBounds);
  }
});

test("the mobile footer FAQ and back-to-top work with the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/destinations");
  const footer = page.getByRole("contentinfo");
  const faqLink = footer.getByRole("link", { name: "FAQs", exact: true });
  await faqLink.focus();
  await faqLink.press("Enter");
  await expect(page).toHaveURL(/\/#faq$/);
  await expect(page.locator("#faq")).toBeInViewport();

  const linkedin = footer.getByRole("link", { name: "LinkedIn", exact: true });
  const top = footer.getByRole("link", { name: "Back to top" });
  await linkedin.focus();
  await page.keyboard.press("Tab");
  await expect(top).toBeFocused();
  await expect(top).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});
