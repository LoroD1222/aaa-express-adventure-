import "server-only";
import { z } from "zod";
import { parseBookingDay, todayInArusha } from "./booking-date";
import tripPhotos from "./trip-card-photos.json";
import { exampleDepartures } from "./group-departure-examples";
import { queryPublishedSanity } from "./sanity-query";

const query = `*[_type == "groupDeparture" && bookingStatus == "scheduled" && startDate >= $today]
  | order(startDate asc, routeName asc) {
    _id, routeName, durationDays, startDate, endDate, highlights,
    cover{ "src": coalesce(image.asset->url, bundledPath), alt },
    "minimumParticipants": coalesce(minimumParticipants, 4),
    price { amount, currency }, deposit { amount, currency },
    promotionStatus, originalPrice { amount, currency }, seasonStatus, seasonLabel
  }`;
const money = z.object({ amount: z.number().nonnegative(), currency: z.literal("USD").nullish() });
const day = z.string().refine((value) => Boolean(parseBookingDay(value)));
const departureSchema = z.object({
  _id: z.string(), routeName: z.string().trim().min(1), durationDays: z.number().int().positive(),
  startDate: day, endDate: day, highlights: z.array(z.string()), minimumParticipants: z.number().int().positive(),
  cover: z.object({src: z.string(), alt: z.string()}).nullish().catch(null),
  price: money, deposit: money, originalPrice: money.nullish(), promotionStatus: z.string().nullish(),
  seasonStatus: z.string().nullish(), seasonLabel: z.string().nullish(),
}).refine((row) => row.endDate >= row.startDate);
const priceFormat = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2,
});
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", day: "numeric", month: "short", year: "numeric",
});

function presentDeparture(row: z.infer<typeof departureSchema>, example = false) {
  const start = parseBookingDay(row.startDate)!;
  const end = parseBookingDay(row.endDate)!;
  const route = row.routeName.replace(/\s*(?:-|–|—)?\s*\d+\s*days?\s*$/i, "").trim() || row.routeName;
  const original = row.promotionStatus === "discounted" ? row.originalPrice?.amount : undefined;
  const discounted = original !== undefined && original > row.price.amount;
  return {
    example,
    cover: row.cover ?? null,
    route,
    durationDays: row.durationDays,
    id: row._id, title: `${route} — ${row.durationDays} ${row.durationDays === 1 ? "day" : "days"}`,
    dateTime: row.startDate, year: row.startDate.slice(0, 4), day: row.startDate.slice(8),
    month: start.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
    range: dateFormat.formatRange(start, end),
    highlights: row.highlights.map((item) => item.trim()).filter(Boolean),
    minimumParticipants: row.minimumParticipants, price: priceFormat.format(row.price.amount),
    deposit: priceFormat.format(row.deposit.amount),
    originalPrice: discounted ? priceFormat.format(original) : undefined,
    discountPercent: discounted ? Math.round((1 - row.price.amount / original) * 100) : undefined,
    seasonLabel: row.seasonStatus === "rain" ? row.seasonLabel || "Rain season" : undefined,
  };
}

export type GroupDeparture = ReturnType<typeof presentDeparture>;

const examples = exampleDepartures.map((row) => presentDeparture({
  ...row,
  _id: `example-${row.startDate}`,
  cover: tripPhotos[row.coverTrip],
  minimumParticipants: 4,
  price: { amount: row.price },
  deposit: { amount: row.deposit },
}, true));

export function scheduleDepartures(published: GroupDeparture[] | null) {
  return published?.length ? published : examples.filter(row => row.dateTime >= todayInArusha());
}

export async function getGroupDepartures(): Promise<GroupDeparture[] | null> {
  const projectId = process.env.SANITY_PROJECT_ID;
  if (!projectId) return null;
  try {
    const data = await queryPublishedSanity(projectId, query, { today: todayInArusha() });
    const { result } = z.object({ result: z.array(z.unknown()) }).parse(data);
    return result.flatMap((item) => {
      const parsed = departureSchema.safeParse(item);
      if (parsed.success) return [presentDeparture(parsed.data)];
      console.error("Invalid published group departure:", parsed.error.issues.map(({ path }) => path.join(".")));
      return [];
    });
  } catch (error) {
    console.error("Unable to read group departures from Sanity:", error);
    return null;
  }
}
