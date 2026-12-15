import { z } from "zod";
import { parseBookingDay, todayInArusha } from "./booking-date";
import { attributionSchema } from "./inquiry-attribution";
import type { GroupDeparture } from "./group-departures";

export const groupInquirySchema = z.object({
  kind: z.literal("group"),
  departureId: z.string().min(1).max(128),
  submissionId: z.uuid(),
  attribution: attributionSchema.optional().catch(undefined),
  name: z.string().trim().min(2, "Enter your full name.").max(100),
  email: z.union([z.email("Enter a valid email.").max(254), z.literal("")]),
  phone: z.string().trim().max(35).refine(
    (v) => !v || (/^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 7),
    "Enter a valid WhatsApp number.",
  ),
  adults: z.number().int().min(1).max(20),
  preferredDate: z.string().refine((v) => !v || (Boolean(parseBookingDay(v)) && v >= todayInArusha()), "Choose today or a later date."),
  flexible: z.boolean(),
  country: z.string().trim().max(85),
  notes: z.string().trim().max(2500),
  website: z.string().max(200),
}).refine((v) => Boolean(v.email || v.phone), { path: ["email"], message: "Enter an email address or WhatsApp number." });

export function groupInquiryText(input: z.infer<typeof groupInquirySchema>, trip: GroupDeparture) {
  return [
    trip.example ? "Enquiry about a sample departure. Please confirm dates, price and availability." : "Request to join an AAA Express Adventure group",
    trip.title, trip.range, "Departure ID: " + trip.id,
    "Price per person: " + trip.price, "Deposit: " + trip.deposit,
    "Minimum participants: " + trip.minimumParticipants,
    "", "Name: " + input.name, "Travellers: " + input.adults,
    input.email && "Email: " + input.email, input.phone && "WhatsApp: " + input.phone,
    input.country && "Country: " + input.country,
    input.preferredDate && "Preferred travel date: " + input.preferredDate,
    "Flexible dates: " + (input.flexible ? "Yes" : "No"),
    input.notes && "Notes: " + input.notes,
  ].join("\n");
}
