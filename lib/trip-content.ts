import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { z } from "zod";
import type { ItineraryPlan, ItineraryStop } from "./itinerary";
import { pilotSlugs, sanityTrip, tripDocumentId, type SanityTrip } from "./sanity-trip-model";
import { asset, catalogTrips, featured, riverTrip, trips, type Trip } from "./site";

const imageFields = `"src": coalesce(image.asset->url, bundledPath), alt, caption, credit, sourceUrl, license, licenseUrl`;
const query = `*[_type == "aaaTrip" && _id in $ids && slug.current in $slugs]{
  "slug": slug.current, title, description, durationDays, type, budget, stay, activity, parks,
  cover{${imageFields}}, hero{${imageFields}}, gallery[]{${imageFields}},
  overviewTitle, overview, highlights, days[]{
    label, title, description, meals, stay, image{${imageFields}},
    stops[]{name, description, destination, coordinates}
  }, inclusions[]{title, items}, exclusions, faqs[]{question, answer}, price{amount, currency},
  "relatedTripSlugs": relatedTrips[]->slug.current, featuredOrder
}`;

const bundledFeatured = [...featured, riverTrip, trips[7]];

const listingPhotos: Record<string, [string, string]> = {
  "tarangire-serengeti-ngorongoro": ["imgPhotoTour", "Lion resting in dry grass"],
  "manyara-ngorongoro-tarangire": ["imgPhotoTour1", "Ngorongoro Crater from above"],
  "serengeti-lodge-safari": ["imgPhotoTour2", "Hippopotamus beside a shaded pool"],
  "maasai-village-lake-natron": ["imgPhotoTour3", "A guide holding a bow near a thatched home"],
  "northern-circuit-camping": ["imgPhotoTour4", "Giraffe on the northern safari circuit"],
  "manyara-ngorongoro-camping": ["imgPhotoTour5", "Herd grazing on open grassland"],
  "lake-eyasi-hadzabe": ["imgPhotoTour6", "Traveller looking out from a safari vehicle"],
  "mikumi-flying-safari": ["imgPhotoTour7", "Elephant crossing a safari track"],
  "kilimanjaro-lemosho": ["imgPhotoTour8", "Hikers at Stella Point on Kilimanjaro"],
  "kilimanjaro-machame": ["imgPhotoTour9", "Hikers at a Kilimanjaro mountain camp"],
  "materuni-day-trip": ["imgPhotoTour10", "Materuni Waterfalls"],
};

export function withListingPhotos(list: Trip[], records: ReadonlyMap<string, SanityTrip>) {
  return list.map((trip) => {
    const photo = listingPhotos[trip.slug];
    if (!photo || records.get(trip.slug)?.cover) return trip;
    const [name, alt] = photo;
    return { ...trip, image: asset("84:668", name), alt };
  });
}

async function readPilotTrips(projectId: string) {
  const dataset = process.env.SANITY_DATASET || "production";
  if (!/^[a-z0-9]+$/.test(projectId) || !/^[a-z0-9][a-z0-9_-]*$/.test(dataset)) {
    throw new Error("Invalid SANITY_PROJECT_ID or SANITY_DATASET");
  }

  const url = new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`);
  url.searchParams.set("perspective", "published");
  url.searchParams.set("query", query);
  url.searchParams.set("$ids", JSON.stringify(pilotSlugs.map(tripDocumentId)));
  url.searchParams.set("$slugs", JSON.stringify(pilotSlugs));
  const token = process.env.SANITY_READ_TOKEN;
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!response.ok) throw new Error(`Sanity trip query returned ${response.status}`);

  const { result } = z.object({ result: z.array(z.unknown()) }).parse(await response.json());
  const records = new Map<string, SanityTrip>();
  for (const row of result) {
    const parsed = sanityTrip.safeParse(row);
    if (parsed.success) records.set(parsed.data.slug, parsed.data);
    else console.error("Invalid published Sanity trip:", parsed.error.issues.map(({ path }) => path.join(".")).join(", "));
  }
  return records;
}

function applyTripFields(bundled: Trip, content: SanityTrip): Trip {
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
    image: content.cover?.src ?? bundled.image,
    alt: content.cover?.alt ?? bundled.alt,
  };
}

export const getTripContent = cache(async () => {
  const projectId = process.env.SANITY_PROJECT_ID;
  const managedSlugs = new Set<string>(projectId ? pilotSlugs : []);
  let records = new Map<string, SanityTrip>();
  if (projectId) {
    await connection();
    try {
      records = await readPilotTrips(projectId);
    } catch (error) {
      console.error("Unable to read the pilot trips from Sanity:", error);
    }
  }

  const bySlug = new Map<string, Trip>();
  for (const trip of trips) {
    const content = records.get(trip.slug);
    if (content) bySlug.set(trip.slug, applyTripFields(trip, content));
    else if (!managedSlugs.has(trip.slug)) bySlug.set(trip.slug, trip);
  }

  const homepage = bundledFeatured.flatMap((trip, order) =>
    managedSlugs.has(trip.slug) ? [] : [{ trip, order }],
  );
  for (const [slug, content] of records) {
    const trip = bySlug.get(slug);
    if (trip && content.featuredOrder != null) homepage.push({ trip, order: content.featuredOrder });
  }

  return {
    records,
    bySlug,
    trips: [...bySlug.values()],
    catalog: catalogTrips.flatMap(({ slug }) => bySlug.get(slug) ?? []),
    featured: homepage.sort((a, b) => a.order - b.order).map(({ trip }) => trip),
  };
});

export function sanityItinerary(content: SanityTrip, riverLayout: boolean): ItineraryPlan {
  const stops: ItineraryStop[] = [];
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
      stay: day.stay, meals: day.meals, photo: day.image ?? undefined,
      stayOptions: undefined, stayPhotos: [],
      stopIndex: day.stops.length ? firstStop + Math.max(destinationStop, 0) : -1,
    };
  });
  return { days, stops, duration: content.durationDays, initialDays: riverLayout && days.length > 3 ? [0, 3] : [0] };
}
