import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { getCliClient } from "sanity/cli";
import { itineraryPhotography, tripItinerary, type ItineraryPhoto } from "../../lib/itinerary";
import { legacyRedirects } from "../../lib/legacy";
import { sanityAccommodation, sanityTrip, tripDocumentId } from "../../lib/sanity-trip-model";
import { featured, galleryPhotos, riverTrip, tripFaq, tripPath, trips } from "../../lib/site";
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

const bundledFeatured = [...featured, riverTrip, trips[7]];
const accommodationSources = [
  { name: "Endoro Lodge", kind: "Lodge", images: ["endoro-lodge"] },
  { name: "Farm of Dreams Lodge", kind: "Lodge", images: ["farm-of-dreams-lodge"] },
  { name: "Serengeti Heritage Camp", kind: "Tented camp", images: ["serengeti-heritage"] },
  { name: "Serengeti Serena Safari Lodge", kind: "Lodge", images: ["serengeti-serena"] },
  { name: "Planet Lodge", kind: "Lodge", images: ["planet-lodge"] },
  { name: "Sangaiwe Tented Camp", kind: "Tented camp", images: ["sangaiwe"] },
  { name: "Lemala Ngorongoro Tented Camp", kind: "Tented camp", images: ["lemala-ngorongoro"] },
];
const accommodations = new Map<string, {
  _id: string;
  _type: "aaaAccommodation";
  name: string;
  kind?: string | null;
  description?: string;
  photos: ReturnType<typeof photoFields>[];
}>();

function accommodationRef(value: unknown) {
  const { name, kind, description, photos } = sanityAccommodation.parse(value);
  const id = `aaaAccommodation-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
  if (!accommodations.has(id)) {
    accommodations.set(id, { _id: id, _type: "aaaAccommodation", name, kind, description, photos: keyed(photos.map(photoFields)) });
  }
  return { _type: "reference", _ref: id };
}

function dayAccommodations(day: ReturnType<typeof tripItinerary>["days"][number]) {
  if (day.stayOptions?.length) {
    return day.stayOptions.map((option) => accommodationRef({
      ...option,
      kind: option.name === "Safari lodge" ? "Lodge" : "Tented camp",
    }));
  }
  const knownStays = accommodationSources.filter(({ images }) => day.stayPhotos.some(({ src }) =>
    images.some((image) => src.endsWith(`/${image}.webp`)),
  ));
  return knownStays.length === 1 ? [accommodationRef({ ...knownStays[0], photos: day.stayPhotos })] : [];
}

const documents = trips.map((trip) => {
  const { slug } = trip;
  const isRiver = slug === riverTrip.slug;
  const plan = tripItinerary(trip);
  const featuredOrder = bundledFeatured.findIndex((item) => item.slug === slug);
  const overview = itineraryPhotography[slug]?.overview ?? (isRiver
    ? galleryPhotos.map((src, index) => ({ src, alt: riverGalleryLabels[index] }))
    : []);
  const content = sanityTrip.safeParse({
    slug, title: trip.title, description: trip.description, durationDays: trip.days,
    type: trip.type, budget: trip.budget, stay: trip.stay, activity: trip.activity, parks: trip.parks,
    gallery: overview,
    overview: [isRiver ? riverOverview : standardOverview],
    highlights: isRiver ? riverHighlights : [],
    days: plan.days.map((day, dayIndex) => ({
      label: day.label, title: day.title, description: day.description, meals: day.meals, stay: day.stay,
      image: day.photo,
      stayPhotos: day.stayPhotos,
      stops: plan.stops.filter((stop) => stop.dayIndex === dayIndex).map((stop) => ({
        name: stop.name, description: stop.description, destination: stop.href?.split("/").at(-1),
        coordinates: { lat: stop.point[0], lng: stop.point[1] },
      })),
    })),
    inclusions: (isRiver ? riverInclusions : standardInclusions).map(([title, items]) => ({ title, items })),
    exclusions: isRiver ? riverExclusions : undefined,
    faqs: tripFaq.map(([question, answer]) => ({ question, answer })),
    price: isRiver ? riverPrice : undefined,
    featuredOrder: featuredOrder >= 0 ? featuredOrder : undefined,
  });
  if (!content.success) {
    throw new Error(`${slug}: ${content.error.issues.map(({ path, message }) => `${path.join(".")} ${message}`).join(", ")}`);
  }

  const { gallery, days, inclusions, faqs, relatedTripSlugs: _, ...fields } = content.data;
  return {
    ...fields,
    _id: tripDocumentId(slug),
    _type: "aaaTrip",
    slug: { _type: "slug", current: slug },
    legacyPaths: Object.keys(legacyRedirects).filter((path) => legacyRedirects[path] === tripPath(trip)),
    gallery: keyed(gallery.map(photoFields)),
    days: keyed(days.map(({ image, stops, stayPhotos, accommodations: _, ...day }, index) => {
      const references = dayAccommodations(plan.days[index]);
      return {
        _type: "tripDay", ...day, image: image ? photoFields(image) : undefined,
        stayPhotos: references.length ? undefined : keyed(stayPhotos.map(photoFields)),
        accommodations: references.length ? keyed(references) : undefined,
        stops: keyed(stops.map(({ coordinates, ...stop }) => ({
          _type: "tripStop", ...stop, coordinates: { _type: "geopoint", ...coordinates },
        }))),
      };
    })),
    inclusions: keyed(inclusions.map((group) => ({ _type: "inclusionGroup", ...group }))),
    faqs: keyed(faqs.map((faq) => ({ _type: "tripFaq", ...faq }))),
  };
});

if (new Set(documents.map(({ _id }) => _id)).size !== documents.length) {
  throw new Error("Duplicate trip document IDs in the bundled catalog.");
}
const allDocuments = [...accommodations.values(), ...documents];
const totalDays = documents.reduce((total, { days }) => total + days.length, 0);
console.log(`Validated ${documents.length} itineraries, ${totalDays} itinerary entries and ${accommodations.size} accommodations.`);

if (process.argv.includes("--apply")) {
  const client = getCliClient({ apiVersion: "2025-02-19", useCdn: false, perspective: "raw" });
  const { projectId, dataset, token } = client.config();
  if (!projectId || !dataset || !token) throw new Error("Sign in with the Sanity CLI, then run the import with --with-user-token.");

  const ids = allDocuments.map(({ _id }) => _id);
  const existing = new Set(await client.fetch<string[]>(
    `*[_type in ["aaaTrip", "aaaAccommodation"] && !(_id in path("versions.**"))]._id`,
  ));
  const missing = allDocuments.filter(({ _id }) => !existing.has(_id) && !existing.has(`drafts.${_id}`));
  console.log(`${projectId}/${dataset}: ${missing.length} documents to create; ${ids.length - missing.length} already published or in draft.`);
  if (missing.length) {
    const transaction = client.transaction();
    for (const document of missing) transaction.createIfNotExists<(typeof allDocuments)[number]>(document);
    await transaction.commit({ visibility: "sync" });
  }
  const published = await client.withConfig({ perspective: "published" }).fetch<{ itineraries: number; accommodations: number }>(
    `{"itineraries": count(*[_type == "aaaTrip" && _id in $ids]),
      "accommodations": count(*[_type == "aaaAccommodation" && _id in $ids])}`,
    { ids },
  );
  console.log(`Published in Sanity: ${published.itineraries} itineraries and ${published.accommodations} accommodations.`);
}
