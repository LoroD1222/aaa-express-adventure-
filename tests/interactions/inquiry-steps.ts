import { expect, type Page } from "@playwright/test";

export async function advanceInquiry(page: Page, destination: number) {
  const form = page.getByRole("form", { name: "Book your Tanzania trip" });
  const current = Number(await form.getAttribute("data-inquiry-step"));
  for (let step = current; step < destination; step++) {
    await form.getByRole("button", { name: "Next", exact: true }).click();
    await expect(form).toHaveAttribute("data-inquiry-step", String(step + 1));
  }
}

export async function openInquiryDates(page: Page) {
  await advanceInquiry(page, 3);
  await page.getByRole("button", { name: "Specific dates", exact: true }).click();
}
