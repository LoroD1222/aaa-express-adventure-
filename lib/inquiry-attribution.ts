import { z } from "zod";

const parameter = z.string().trim().min(1).max(512).optional().catch(undefined);

export const attributionSchema = z.object({
  utm_source: parameter,
  utm_medium: parameter,
  utm_campaign: parameter,
  fbclid: parameter,
});

export function inquiryAttribution() {
  const query = new URLSearchParams(window.location.search);
  return attributionSchema.parse(Object.fromEntries(query));
}
