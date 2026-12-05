import { createClient } from "@sanity/client";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { itineraryPhotography, tripItinerary, type ItineraryPhoto } from "../../lib/itinerary";
import { legacyRedirects } from "../../lib/legacy";
import { pilotSlugs, sanityTrip, tripDocumentId } from "../../lib/sanity-trip-model";
import { asset, galleryPhotos, riverTrip, tripFaq, tripImage, tripPath, trips } from "../../lib/site";
import {
  riverExclusions, riverGalleryLabels, riverHighlights, riverInclusions, riverOverview,
  riverPrice, standardInclusions, standardOverview,
} from "../../lib/trip-page-defaults";

function keyed<T extends object>(items: T[]) {
  return items.map((item, index) => ({ ...item, _key: String(index + 1) }));
}

function photoFields(photo: ItineraryPhoto) {
  if (!existsSync(fileURLToPath(new URL(`../../public${photo.src}`, import.meta.url)))) {
    throw new Error(`Missing bundled image ${photo.src}`);
  }
  return { _type: "tripImage", bundledPath: photo.src, alt: photo.alt, caption: photo.caption };
}

const documents = pilotSlugs.map((slug) => {
  const trip = trips.find((item) => item.slug === slug);
  if (!trip) throw new Error(`Bundled trip ${slug} was not found`);

  const isRiver = slug === riverTrip.slug;
  const plan = tripItinerary(trip);
  const cover = { src: tripImage(trip), alt: trip.alt };
  const overview = itineraryPhotography[slug]?.overview ?? (isRiver
    ? galleryPhotos.map((src, index) => ({ src, alt: riverGalleryLabels[index] }))
    : [cover]);
  const content = sanityTrip.parse({
    slug, title: trip.title, description: trip.description, durationDays: trip.days,
    type: trip.type, budget: trip.budget, stay: trip.stay, activity: trip.activity, parks: trip.parks,
    cover,
    hero: isRiver ? { src: asset("75:311", "imgHeroImage"), alt: "Wildebeest grazing on the Serengeti plains" } : cover,
    gallery: overview,
    overview: [isRiver ? riverOverview : standardOverview],
    highlights: isRiver ? riverHighlights : [trip.activity, trip.stay, trip.type, `${trip.days} days`],
    days: plan.days.map((day, dayIndex) => ({
      label: day.label, title: day.title, description: day.description, meals: day.meals, stay: day.stay,
      image: day.photo,
      stops: plan.stops.filter((stop) => stop.dayIndex === dayIndex).map((stop) => ({
        name: stop.name, description: stop.description, destination: stop.href?.split("/").at(-1),
        coordinates: { lat: stop.point[0], lng: stop.point[1] },
      })),
    })),
    inclusions: (isRiver ? riverInclusions : standardInclusions).map(([title, items]) => ({ title, items })),
    exclusions: isRiver ? riverExclusions : undefined,
    faqs: tripFaq.map(([question, answer]) => ({ question, answer })),
    price: isRiver ? riverPrice : undefined,
    featuredOrder: isRiver ? 3 : undefined,
  });

  const { cover: coverImage, hero, gallery, days, inclusions, faqs, relatedTripSlugs: _, ...fields } = content;
  return {
    ...fields,
    _id: tripDocumentId(slug),
    _type: "aaaTrip",
    slug: { _type: "slug", current: slug },
    legacyPaths: Object.keys(legacyRedirects).filter((path) => legacyRedirects[path] === tripPath(trip)),
    cover: coverImage && photoFields(coverImage),
    hero: hero && photoFields(hero),
    gallery: keyed(gallery.map(photoFields)),
    days: keyed(days.map(({ image, stops, ...day }) => ({
      _type: "tripDay", ...day, image: image && photoFields(image),
      stops: keyed(stops.map(({ coordinates, ...stop }) => ({
        _type: "tripStop", ...stop, coordinates: { _type: "geopoint", ...coordinates },
      }))),
    }))),
    inclusions: keyed(inclusions.map((group) => ({ _type: "inclusionGroup", ...group }))),
    faqs: keyed(faqs.map((faq) => ({ _type: "tripFaq", ...faq }))),
  };
});

for (const trip of documents) {
  console.log(`${trip.slug.current} — ${trip.durationDays} advertised days, ${trip.days.length} itinerary entries`);
}

if (process.argv.includes("--apply")) {
  const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
  const token = process.env.SANITY_WRITE_TOKEN;
  if (!projectId || !token) throw new Error("Set SANITY_STUDIO_PROJECT_ID and SANITY_WRITE_TOKEN to import the pilot.");
  const client = createClient({
    projectId, dataset: process.env.SANITY_STUDIO_DATASET || "production",
    token, apiVersion: "2025-02-19", useCdn: false,
  });
  const transaction = client.transaction();
  for (const trip of documents) transaction.createIfNotExists(trip);
  await transaction.commit({ visibility: "sync" });
  console.log("Both pilot trip documents are available in Sanity. Existing documents were preserved.");
}
