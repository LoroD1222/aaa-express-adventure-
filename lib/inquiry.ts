import { z } from "zod";

export const tripTypes = [
  "Wildlife safari",
  "Kilimanjaro trek",
  "Cultural tour",
  "Beach holiday",
  "Day trip",
  "Not sure yet",
] as const;
export const lodgeTypes = ["Budget", "Mid-range", "Luxury"] as const;
const optionalDate = z.string().check(
  z.refine((value) => {
    if (!value) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00Z");
    return (
      !isNaN(+date) &&
      date.toISOString().slice(0, 10) === value &&
      value >= new Date().toISOString().slice(0, 10)
    );
  }, "Choose a valid arrival date today or later."),
);

export const inquirySchema = z.object({
  submissionId: z.uuid(),
  name: z.string().trim().min(2, "Enter your full name.").max(100),
  email: z.email("Enter a valid email address.").max(254),
  phone: z
    .string()
    .trim()
    .max(35)
    .refine(
      (v) =>
        !v || (/^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 7),
      "Enter a valid phone number.",
    ),
  country: z.string().trim().min(2, "Enter your country.").max(85),
  type: z.enum(tripTypes, { error: "Choose a trip type." }),
  arrival: optionalDate,
  days: z
    .number()
    .int()
    .min(1, "Choose at least one day.")
    .max(60, "Choose up to 60 days."),
  adults: z
    .number()
    .int()
    .min(1, "Choose at least one adult.")
    .max(30, "Choose up to 30 adults."),
  children: z.number().int().min(0).max(30),
  lodge: z.enum(lodgeTypes, { error: "Choose an accommodation budget." }),
  message: z
    .string()
    .trim()
    .max(2500, "Keep your message within 2,500 characters."),
  consent: z.literal(true, {
    error: "Agree to be contacted about this inquiry.",
  }),
  website: z.string().max(200),
});
export type Inquiry = z.infer<typeof inquirySchema>;
export type Prefill = Partial<
  Pick<Inquiry, "type" | "days" | "adults" | "lodge" | "message">
>;

export function inquiryText(input: Inquiry) {
  return [
    "A trip inquiry from the AAA Express Adventure website.",
    "",
    "Name: " + input.name,
    "Email: " + input.email,
    "Phone / WhatsApp: " + (input.phone || "Not provided"),
    "Country: " + input.country,
    "Trip type: " + input.type,
    "Arrival date: " + (input.arrival || "Flexible"),
    "Days: " + input.days,
    "Adults: " + input.adults,
    "Children: " + input.children,
    "Accommodation: " + input.lodge,
    "",
    "Message:",
    input.message || "No additional details.",
    "",
    "The traveller agreed to be contacted about this inquiry.",
  ].join("\n");
}
