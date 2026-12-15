import { z } from "zod";
import { parseBookingDay, todayInArusha } from "./booking-date";
import { attributionSchema } from "./inquiry-attribution";

export const tripTypes = [
  "Wildlife safari",
  "Kilimanjaro trek",
  "Cultural tour",
  "Beach holiday",
  "Day trip",
  "Not sure yet",
] as const;
export const lodgeTypes = ["Budget", "Mid-range", "Luxury"] as const;
export const partyTypes = ["Solo", "Couple", "Family", "Group"] as const;
export const contactMethods = ["Email", "WhatsApp"] as const;
export const climbStyles = ["Group climb", "Private climb", "Not sure yet"] as const;
export const budgetRanges = ["Under $2,500", "$2,500–$4,000", "$4,000–$6,000", "$6,000+"] as const;
export const destinationsMaxLength = 180;
const optionalDate = z.string().check(
  z.refine(
    (value) => !value || (Boolean(parseBookingDay(value)) && value >= todayInArusha()),
    "Choose a valid arrival date today or later.",
  ),
);

export const inquirySchema = z.object({
  submissionId: z.uuid(),
  attribution: attributionSchema.optional().catch(undefined),
  packageName: z.string().trim().max(300).optional().catch(undefined),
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
  destinations: z.string().trim().max(destinationsMaxLength)
    .refine((value) => !/[\r\n]/.test(value), "Enter destinations on one line.")
    .optional(),
  message: z
    .string()
    .trim()
    .max(2500, "Keep your message within 2,500 characters."),
  consent: z.literal(true, {
    error: "Agree to be contacted about this inquiry.",
  }),
  website: z.string().max(200),
  planning: z.object({
    experiences: z.array(z.enum(tripTypes)).min(1).max(tripTypes.length),
    party: z.enum(partyTypes).optional(),
    timing: z.string().trim().max(50),
    departure: optionalDate,
    flexibility: z.number().int().min(0).max(7).optional(),
    durations: z.array(z.object({
      experience: z.enum(tripTypes),
      days: z.string().trim().min(1).max(20),
    })).max(tripTypes.length),
    climb: z.enum(climbStyles).optional(),
    budget: z.number().positive().optional(),
    budgetRange: z.enum(budgetRanges).optional(),
    // In-flight forms opened before the contact options changed can still submit.
    contact: z.enum([...contactMethods, "Phone"]),
  }).optional(),
}).superRefine((input, context) => {
  if (input.planning?.departure && input.arrival && input.planning.departure < input.arrival) {
    context.addIssue({ code: "custom", path: ["departure"], message: "Choose a departure date on or after arrival." });
  }
  if (input.planning && input.planning.contact !== "Email" && !input.phone) {
    context.addIssue({ code: "custom", path: ["phone"], message: "Enter a phone number for your preferred contact method." });
  }
});
export type Inquiry = z.infer<typeof inquirySchema>;
export type Prefill = Partial<
  Pick<Inquiry, "type" | "days" | "adults" | "lodge" | "destinations" | "message" | "packageName">
>;

export function inquiryText(input: Inquiry) {
  const planning = input.planning;
  const travelDates = input.arrival
    ? "Arrival date: " + input.arrival
    : "Travel timing: " + (planning?.timing || "Flexible");
  const details = planning ? [
    "Experiences: " + planning.experiences.join(", "),
    planning.party && "Travel group: " + planning.party,
    planning.departure && "Departure date: " + planning.departure,
    planning.flexibility !== undefined && "Date flexibility: " + (planning.flexibility ? "±" + planning.flexibility + " days" : "Exact dates"),
    planning.durations.length > 0 && "Days by experience: " + planning.durations.map(({ experience, days }) => experience + " " + days).join(", "),
    planning.climb && "Kilimanjaro climb: " + planning.climb,
    planning.budget !== undefined && "Budget per person: USD " + planning.budget,
    planning.budgetRange && "Budget preference per person (USD): " + planning.budgetRange,
    "Preferred contact: " + planning.contact,
  ].filter(Boolean) : [];
  return [
    "A trip inquiry from the AAA Express Adventure website.",
    "",
    "Name: " + input.name,
    "Email: " + input.email,
    "Phone / WhatsApp: " + (input.phone || "Not provided"),
    "Country: " + input.country,
    "Trip type: " + input.type,
    ...(input.destinations ? ["Destinations: " + input.destinations] : []),
    travelDates,
    "Days: " + input.days,
    "Adults: " + input.adults,
    "Children: " + input.children,
    "Accommodation: " + input.lodge,
    ...details,
    "",
    "Message:",
    input.message || "No additional details.",
    "",
    "The traveller agreed to be contacted about this inquiry.",
  ].join("\n");
}
