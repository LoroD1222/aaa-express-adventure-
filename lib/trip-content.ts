import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { z } from "zod";
import { itineraryPhotography, type ItineraryPlan, type ItineraryStop } from "./itinerary";
import { isSanityImage, pilotSlugs, sanityTrip, sanityTripSummary, type SanityTrip, type SanityTripSummary } from "./sanity-trip-model";
import { asset, catalogTrips, featured, riverTrip, trips, type Trip } from "./site";

const imageFields = `"src": coalesce(image.asset->url, bundledPath), alt, caption, credit, sourceUrl, license, licenseUrl`;
const query = `*[_type == "aaaTrip" && slug.current in $slugs && _id == ("aaaTrip-" + slug.current)]{
  "slug": slug.current, title, description, durationDays, type, budget, stay, activity, parks, featuredOrder,
  cover{${imageFields}},
  ($allDetails || slug.current == $detailSlug) => {
    hero{${imageFields}}, gallery[]{${imageFields}}, overviewTitle, overview, highlights, days[]{
      label, title, description, meals, stay, image{${imageFields}}, stayPhotos[]{${imageFields}},
      accommodations[]->{name, kind, description, photos[]{${imageFields}}},
      stops[]{name, description, destination, coordinates}
    }, inclusions[]{title, items}, exclusions, faqs[]{question, answer}, price{amount, currency},
    "relatedTripSlugs": (relatedTrips[]->)[defined(slug.current)].slug.current
  }
}`;

const bundledFeatured = [...featured, riverTrip, trips[7]];
const slugs = JSON.stringify(trips.map(({ slug }) => slug));

const listingPhotos: Record<string, [string, string]> = {
  "tarangire-serengeti-ngorongoro": ["imgPhotoTour", "Lion resting in dry grass"],
  "manyara-ngorongoro-tarangire": ["imgPhotoTour1", "Ngorongoro Crater from above"],
  "serengeti-lodge-safari": ["imgPhotoTour2", "Hippopotamus beside a shaded pool"],
  "maasai-village-lake-natron": ["imgPhotoTour3", "A guide holding a bow near a thatched home"],
  "northern-circuit-camping": ["imgPhotoTour4", "Giraffe on the northern safari circuit"],
  "manyara-ngorongoro-camping": ["imgPhotoTour5", "Herd grazing on open grassland"],
  "lake-eyasi-hadzabe": ["imgPhotoTour6", "Traveller looking out from a safari vehicle"],
  "mikumi-flying-safari": ["imgPhotoTour7", "Elephant crossing a safari track"],
  "materuni-day-trip": ["imgPhotoTour10", "Materuni Waterfalls"],
};

export function withListingPhotos(list: Trip[], records: ReadonlyMap<string, SanityTripSummary>) {
  return list.map((trip) => {
    const photo = listingPhotos[trip.slug];
    if (!photo || records.get(trip.slug)?.cover) return trip;
    const [name, alt] = photo;
    return { ...trip, image: asset("84:668", name), alt };
  });
}

async function readTrips(projectId: string, detailsFor?: string | true) {
  const dataset = process.env.SANITY_DATASET || "production";
  if (!/^[a-z0-9]+$/.test(projectId) || !/^[a-z0-9][a-z0-9_-]*$/.test(dataset)) {
    throw new Error("Invalid SANITY_PROJECT_ID or SANITY_DATASET");
  }

  const url = new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`);
  url.searchParams.set("perspective", "published");
  url.searchParams.set("query", query);
  url.searchParams.set("$slugs", slugs);
  url.searchParams.set("$allDetails", JSON.stringify(detailsFor === true));
  url.searchParams.set("$detailSlug", JSON.stringify(typeof detailsFor === "string" ? detailsFor : null));
  const token = process.env.SANITY_READ_TOKEN;
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!response.ok) throw new Error(`Sanity trip query returned ${response.status}`);

  const { result } = z.object({ result: z.array(z.unknown()) }).parse(await response.json());
  const records = new Map<string, SanityTripSummary>();
  const details = new Map<string, SanityTrip>();
  for (const row of result) {
    const parsed = sanityTripSummary.safeParse(row);
    if (parsed.success) records.set(parsed.data.slug, parsed.data);
    else console.error("Invalid published Sanity trip:", parsed.error.issues.map(({ path }) => path.join(".")).join(", "));
    if (parsed.success && (detailsFor === true || detailsFor === parsed.data.slug)) {
      const detail = sanityTrip.safeParse(row);
      if (detail.success) details.set(parsed.data.slug, detail.data);
      else console.error("Invalid published Sanity itinerary:", parsed.data.slug, detail.error.issues.map(({ path }) => path.join(".")).join(", "));
    }
  }
  return { records, details };
}

function applyTripFields(bundled: Trip, content: SanityTripSummary): Trip {
  const cover = content.cover;
  return {
    ...bundled,
    title: content.title,
    description: content.description,
    days: content.durationDays,
    type: content.type,
    budget: content.budget,
    stay: content.stay,
    activity: content.activity,
    parks: content.parks,
    image: cover?.src ?? bundled.image,
    alt: cover?.alt ?? bundled.alt,
    cardPhoto: bundled.cardPhoto && cover && isSanityImage(cover.src) ? cover : bundled.cardPhoto,
  };
}

export const getTripContent = cache(async (detailsFor?: string | true) => {
  const projectId = process.env.SANITY_PROJECT_ID;
  let managedSlugs = new Set<string>();
  let records = new Map<string, SanityTripSummary>();
  let details = new Map<string, SanityTrip>();
  if (projectId) {
    await connection();
    try {
      ({ records, details } = await readTrips(projectId, detailsFor));
      managedSlugs = new Set(pilotSlugs);
    } catch (error) {
      console.error("Unable to read trips from Sanity:", error);
    }
  }

  const bySlug = new Map<string, Trip>();
  for (const trip of trips) {
    const content = records.get(trip.slug);
    if (content) bySlug.set(trip.slug, applyTripFields(trip, content));
    else if (!managedSlugs.has(trip.slug)) bySlug.set(trip.slug, trip);
  }

  const homepage: { trip: Trip & { photo?: string }; order: number }[] = bundledFeatured.flatMap((trip, order) =>
    managedSlugs.has(trip.slug) || records.has(trip.slug) ? [] : [{ trip, order }],
  );
  for (const [slug, content] of records) {
    const trip = bySlug.get(slug);
    if (!trip || content.featuredOrder == null) continue;
    const featuredCard = featured.find((item) => item.slug === slug);
    homepage.push({
      order: content.featuredOrder,
      trip: featuredCard ? {
        ...trip,
        budget: featuredCard.budget,
        activity: featuredCard.activity,
        stay: featuredCard.stay,
        photo: content.cover?.src ?? featuredCard.photo,
        alt: content.cover?.alt ?? featuredCard.alt,
      } : trip,
    });
  }

  return {
    records,
    details,
    bySlug,
    trips: [...bySlug.values()],
    catalog: catalogTrips.flatMap(({ slug }) => bySlug.get(slug) ?? []),
    featured: homepage.sort((a, b) => a.order - b.order).map(({ trip }) => trip),
  };
});

export function sanityItinerary(content: SanityTrip, riverLayout: boolean): ItineraryPlan {
  const stops: ItineraryStop[] = [];
  const updatedPhotos = new Map(itineraryPhotography[content.slug]?.days?.flatMap((photo) =>
    photo?.replacesBundledImage ? [[photo.replacesBundledImage, photo] as const] : [],
  ));
  const days = content.days.map((day, dayIndex) => {
    const firstStop = stops.length;
    const destinationStop = day.stops.findIndex(({ destination }) => destination);
    for (const stop of day.stops) {
      stops.push({
        name: stop.name,
        point: [stop.coordinates.lat, stop.coordinates.lng],
        description: stop.description ?? day.description.split("\n\n")[0],
        label: day.label,
        dayIndex,
        href: stop.destination ? `/destinations/${stop.destination}` : undefined,
      });
    }
    return {
      label: day.label, title: day.title, description: day.description,
      stay: day.stay, meals: day.meals,
      photo: day.image ? updatedPhotos.get(day.image.src) ?? day.image : undefined,
      stayOptions: day.accommodations.length ? day.accommodations.map((stay) => ({
        name: stay.name,
        icon: stay.kind === "Lodge" ? "premium-crown.svg" : stay.kind === "Tented camp" ? "signature-star.svg" : "accommodation.svg",
        description: stay.description ?? "",
        photos: stay.photos,
      })) : undefined,
      stayPhotos: day.stayPhotos,
      stopIndex: day.stops.length ? firstStop + Math.max(destinationStop, 0) : -1,
    };
  });
  return { days, stops, duration: content.durationDays, initialDays: riverLayout && days.length > 3 ? [0, 3] : [0] };
}
