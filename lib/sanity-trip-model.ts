import { searchFields } from "./editorial-model";
import { itineraryLinkPath } from "./itinerary-links";
import { z } from "zod";

export const pilotSlugs = [
  "northern-serengeti-river-crossing-safari",
  "8-day-kilimanjaro-northern-circuit-route",
] as const;
export const tripDocumentId = (slug: string) => `aaaTrip-${slug}`;

export const tripCategories = ["Northern circuit", "Southern circuit", "Kilimanjaro", "Trekking", "Cultural", "Day trips"] as const;
export const tripBudgets = ["Budget camping", "Mid-range", "Luxury lodge"] as const;
export const tripCurrencies = ["USD", "EUR", "GBP", "TZS"] as const;

const text = z.string().trim().min(1);
const optionalText = z.string().nullish().transform((value) => value?.trim() || undefined);
const list = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((value) => value ?? []);
const relatedPage = z.object({ label: text.min(2).max(100), href: z.string() }).transform(({ label, href }) => {
  const path = itineraryLinkPath(href);
  return path ? { label, href: path } : null;
}).catch(null);
const relatedPages = list(relatedPage).transform(items => items.filter(item => item !== null));
export const tripSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slug = text.regex(tripSlugPattern);
const webUrl = z.url({ protocol: /^https?$/ }).nullish();
const localImage = /^\/(?:figma|live-trips|itinerary-photos|kilimanjaro)\/[a-zA-Z0-9_./-]+\.(?:webp|avif|png|jpe?g)$/;

export function isSanityImage(src: string) {
  return src.startsWith("https://cdn.sanity.io/images/");
}

const image = z.object({
  src: text.refine((value) => isSanityImage(value) || (localImage.test(value) && !value.split("/").includes(".."))),
  alt: text,
  caption: optionalText,
  credit: optionalText,
  sourceUrl: webUrl,
  license: optionalText,
  licenseUrl: webUrl,
});

const stop = z.object({
  name: text,
  description: optionalText,
  destination: slug.nullish(),
  coordinates: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }),
});

export const accommodationKinds = ["Lodge", "Tented camp", "Hotel", "Campsite", "Mountain hut", "Other"] as const;

export const sanityAccommodation = z.object({
  name: text,
  kind: z.enum(accommodationKinds).nullish(),
  description: optionalText,
  photos: list(image),
});

export const sanityTripSummary = searchFields.extend({
  slug,
  title: text,
  description: text,
  durationDays: z.number().int().min(1).max(60),
  type: z.enum(tripCategories),
  budget: z.enum(tripBudgets),
  stay: text,
  activity: text,
  parks: list(slug),
  cover: image.nullish(),
  featuredOrder: z.number().int().min(0).nullish(),
});

export const sanityTrip = sanityTripSummary.extend({
  hero: image.nullish(),
  gallery: list(image),
  overviewTitle: optionalText,
  overview: list(text),
  highlights: list(text),
  relatedPages,
  days: z.array(z.object({
    label: text,
    title: text,
    description: text,
    meals: optionalText,
    stay: optionalText,
    stayPhotos: list(image),
    accommodations: list(sanityAccommodation.nullable()).transform((items) => items.filter((item) => item !== null)),
    image: image.nullish(),
    stops: list(stop),
    relatedPages,
  })).min(1).max(70),
  inclusions: list(z.object({ title: text, items: z.array(text).min(1) })),
  exclusions: optionalText,
  faqs: list(z.object({ question: text, answer: text })),
  price: z.object({ amount: z.number().positive(), currency: z.enum(tripCurrencies) }).nullish(),
  relatedTripSlugs: list(slug),
});

export type SanityTripSummary = z.infer<typeof sanityTripSummary>;
export type SanityTrip = z.infer<typeof sanityTrip>;
