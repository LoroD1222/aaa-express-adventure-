import { destinations, trips, tripPath, riverTrip } from "./site.ts";
import { itineraryCollectionPath, itineraryCollections, itineraryCollectionsPath } from "./itinerary-collections.ts";

export const figmaRoutes = [
  { route: "/", reference: "home" },
  { route: "/safaris", reference: "trips" },
  { route: tripPath(riverTrip), reference: "trip" },
  { route: "/inquiry", reference: "inquiry" },
  { route: "/about", reference: "about" },
  { route: "/reviews", reference: "reviews" },
  { route: "/destinations", reference: "destinations" },
  { route: "/destinations/serengeti", reference: "serengeti" },
];
export const allRoutes = [
  ...figmaRoutes.map((p) => p.route),
  "/kilimanjaro",
  "/day-trips",
  itineraryCollectionsPath,
  ...itineraryCollections.map(collection => itineraryCollectionPath(collection.slug)),
  "/join-group",
  "/blog",
  "/privacy",
  ...trips.filter((t) => t.slug !== riverTrip.slug).map(tripPath),
  ...destinations
    .filter((d) => d.slug !== "serengeti")
    .map((d) => "/destinations/" + d.slug),
];
export const viewports = [
  { width: 320, height: 700 },
  { width: 360, height: 800 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 414, height: 896 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];
