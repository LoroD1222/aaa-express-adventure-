import publishedTrips from "./live-trips.json" with { type: "json" };
import destinationPages from "./destination-guide-archive.json" with { type: "json" };
import { destinationGuidePath } from "./destination-editorial-model";

export const legacyRedirects: Record<string, string> = {
  "/category/blog": "/blog",
  "/how-many-days-tanzania-safari": "/blog/how-many-days-tanzania-safari",
  "/how-to-get-from-zanzibar-to-mikumi": "/blog/how-to-get-from-zanzibar-to-mikumi",
  "/mikumi-safari-from-zanzibar": "/blog/mikumi-safari-from-zanzibar",
  "/book-now": "/inquiry",
  "/contact": "/inquiry",
  "/contact-tanzania-safari-tours": "/inquiry",
  "/about-us": "/about",
  "/testimonials": "/reviews",
  "/tanzania-safari-company": "/about",
  "/tanzania-safari-company/tanzania-safari-driver-guides": "/about#guides",
  "/tanzania-safari-company/tanzania-safari-testimonials": "/reviews",
  "/tanzania-safari-company/faqs":
    "/safaris/northern-serengeti-river-crossing-safari#faq",
  "/tanzania-safaris-adventure": "/safaris",
  "/southern-circuit-safari-tanzania": "/safaris?type=Southern%20circuit",
  "/budget-safari": "/safaris?type=Budget%20camping",
  "/tented-camping-safari": "/safaris?type=Budget%20camping",
  "/luxury-safari": "/safaris?type=Luxury%20lodge",
  "/cultural-safari/lake-eyasi-trekking-hadzabe-ngorongoro-safari":
    "/safaris/lake-eyasi-hadzabe",
  "/cultural-safari": "/safaris?type=Cultural",
  "/tanzania-day-trips": "/day-trips",
  "/tanzania-day-trips/materuni-waterfalls-and-coffee-plantation-tour":
    "/safaris/materuni-day-trip",
  "/mount-kilimanjaro-climbing-tours": "/kilimanjaro",
  "/mount-kilimanjaro-route": "/kilimanjaro",
  "/kilimanjaro-trekking": "/kilimanjaro",
  "/mount-kilimanjaro-climbing-tours/7-days-kilimanjaro-trekking-machame-route":
    "/safaris/kilimanjaro-machame",
  "/mount-kilimanjaro-route/7-days-kilimanjaro-trekking-machame-route":
    "/safaris/kilimanjaro-machame",
  "/mount-kilimanjaro-climbing-tours/8-days-kilimanjaro-trekking-lemosho-route":
    "/safaris/kilimanjaro-lemosho",
  "/mount-kilimanjaro-route/8-days-kilimanjaro-trekking-lemosho-route":
    "/safaris/kilimanjaro-lemosho",
  "/mount-meru-trekking": "/safaris/mount-meru-trek",
  "/trekking-game-drives/mount-meru-climbing-4-days":
    "/safaris/mount-meru-trek",
  "/tanzania-safari-destinations": "/destinations",
  "/tanzania-safari-destinations/arusha-national-park":
    "/destinations/arusha-national-park",
  "/tanzania-safari-destinations/mount-kilimanjaro-climbing":
    "/destinations/kilimanjaro",
  "/tanzania-safari-destinations/ngorongoro-crater": "/destinations/ngorongoro",
  "/tanzania-safari-destinations/ngorongoro-crater-safari":
    "/destinations/ngorongoro",
  "/tanzania-safari-destinations/serengeti-national-park-safari":
    "/destinations/serengeti",
  "/tanzania-safari-destinations/tarangire-national-park":
    "/destinations/tarangire",
  "/tanzania-safari-destinations/tarangire-national-park-safari":
    "/destinations/tarangire",
  "/tanzania-safari-destinations/zanzibar-archipelago":
    "/destinations/zanzibar",
  "/serengeti-national-park": "/destinations/serengeti",
  "/ngorongoro-crater": "/destinations/ngorongoro",
  "/tarangire-national-park": "/destinations/tarangire",
  "/lake-manyara-national-park": "/destinations/lake-manyara",
  "/nyerere-national-park": "/destinations/nyerere",
  "/nyerere-national-park-safari": "/destinations/nyerere",
  "/mikumi-national-park-safari": "/destinations/mikumi",
  "/2-days-mikumi-national-park-flying-safari-tour":
    "/safaris/mikumi-flying-safari",
  "/tanzania-beach-holidays": "/destinations/zanzibar",
  "/zanzibar-beach-holidays": "/destinations/zanzibar",
  "/luxury-safari-in-tanzania/3-days-tanzania-safari":
    "/safaris/manyara-ngorongoro-tarangire",
  "/budget-safari/4-days-budget-camping-safari-tarangire-serengeti-ngorongoro-crater":
    "/safaris/northern-circuit-camping",
  ...Object.fromEntries(
    publishedTrips.flatMap(({ source, aliases, slug }) =>
      [source, ...aliases].map((path) => [path, "/safaris/" + slug]),
    ),
  ),
  ...Object.fromEntries(destinationPages.map(page =>
    [page.sourcePath, destinationGuidePath(page.destination, page.slug)],
  )),
};
