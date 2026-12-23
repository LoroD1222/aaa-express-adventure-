import { travelGuides, type TravelGuideLink } from "./travel-guide-links.ts";

type ItineraryCollection = {
  slug: string;
  title: string;
  duration: string;
  description: string;
  image: { src: string; alt: string };
  choosing: string;
  guide: TravelGuideLink;
  trips: readonly { slug: string; comparison: string }[];
};

export const itineraryCollectionsPath = "/itineraries";

export const itineraryCollections: readonly ItineraryCollection[] = [
  {
    slug: "short-trips",
    title: "Short trips and flying safaris",
    duration: "1–2 days",
    description: "Use a free day for a waterfall and coffee visit from Arusha or Moshi, or fly from Zanzibar for a game drive in Mikumi or Nyerere.",
    image: { src: "/live-trips/places/materuni-falls.webp", alt: "Materuni Falls cascading through green forest" },
    choosing: "Start with where you’ll be staying. Materuni fits around time in Arusha or Moshi. From Zanzibar, compare flying day trips to Mikumi and Nyerere, or stay overnight in Mikumi for a second game drive.",
    guide: travelGuides.mikumiZanzibar,
    trips: [
      { slug: "materuni-day-trip", comparison: "Choose this for a waterfall walk and a coffee visit on the same outing." },
      { slug: "mikumi-fly-in-day-trip", comparison: "Choose this if you have one free day in Zanzibar and want to return to the island that evening." },
      { slug: "nyerere-fly-in-day-trip", comparison: "Fly from Zanzibar for a day of game viewing in Nyerere National Park." },
      { slug: "mikumi-flying-safari", comparison: "Stay overnight and return to the park for another game drive the next morning." },
    ],
  },
  {
    slug: "northern-circuit",
    title: "Northern circuit safaris",
    duration: "3–5 days",
    description: "Compare shorter safaris through Tarangire, Lake Manyara, Ngorongoro and the Serengeti, with lodge and camping options.",
    image: { src: "/itinerary-photos/envato/ngorongoro-zebras-in-green-grass.webp", alt: "Zebras grazing inside Ngorongoro Crater" },
    choosing: "Decide whether the Serengeti is a priority for these dates. The three-day route visits Lake Manyara, Ngorongoro and Tarangire. The four- and five-day routes add the Serengeti and give you a choice between lodge stays and camping.",
    guide: travelGuides.craterDay,
    trips: [
      { slug: "manyara-ngorongoro-tarangire", comparison: "Cover Lake Manyara, the crater and Tarangire in three days." },
      { slug: "tarangire-serengeti-ngorongoro", comparison: "Pair time in the Serengeti with a Tarangire game drive and the Ngorongoro Crater." },
      { slug: "manyara-serengeti-ngorongoro", comparison: "Choose Lake Manyara in place of Tarangire on a five-day lodge safari." },
      { slug: "5-days-tarangire-serengeti-ngorongoro-camping-safari", comparison: "Camp on a five-day route through Tarangire, the Serengeti and Ngorongoro." },
    ],
  },
  {
    slug: "longer-safaris",
    title: "Migration and longer safaris",
    duration: "6–9 days",
    description: "Spend more time on safari with a northern Serengeti migration itinerary, a Ngorongoro Highlands trek, or a trip with canoeing and night drives.",
    image: { src: "/itinerary-photos/envato/serengeti-zebras-and-wildebeest-crossing.webp", alt: "Wildebeest and zebras crossing water in the Serengeti" },
    choosing: "Pick the experience you want to build the trip around. The river-crossing itinerary focuses on the northern Serengeti, while the other routes make time for highland walks or activities such as canoeing. Wildlife movements vary by season.",
    guide: travelGuides.migration,
    trips: [
      { slug: "northern-serengeti-river-crossing-safari", comparison: "Spend time in the northern Serengeti on a route designed around the Mara River crossing season." },
      { slug: "7-day-tarangire-serengeti-ngorongoro-safari", comparison: "Combine game drives with walks around Empakaai and Olmoti in the Ngorongoro Highlands." },
      { slug: "9-day-night-game-drive-canoeing-walking-safari", comparison: "Mix time in a safari vehicle with canoeing, guided walking and a night game drive." },
    ],
  },
  {
    slug: "trek-and-safari",
    title: "Trekking and safari combinations",
    duration: "11–17 days",
    description: "Compare itineraries that pair a Kilimanjaro or Ol Doinyo Lengai climb with wildlife viewing in Tanzania’s northern parks.",
    image: { src: "/kilimanjaro/trekkers-in-montane-forest.webp", alt: "Trekkers with walking poles on a Kilimanjaro forest trail" },
    choosing: "Choose the mountain first. The Kilimanjaro itineraries set aside several days for the climb and include a safari on the same trip. The Ol Doinyo Lengai option takes you through the Lake Natron area as part of a different trekking and wildlife itinerary.",
    guide: travelGuides.climbingRoutes,
    trips: [
      { slug: "11-day-tanzania-safari-and-ol-doinyo-lengai-climb", comparison: "Pair Ol Doinyo Lengai with game drives in Tarangire, the Serengeti and Ngorongoro." },
      { slug: "13-day-tanzania-safari-and-kilimanjaro-climb", comparison: "Combine Tarangire and Ngorongoro with Lake Natron and Kilimanjaro’s Machame Route." },
      { slug: "17-day-tanzania-safari-and-kilimanjaro-climb", comparison: "Add a Mount Meru trek before the safari and Kilimanjaro’s Machame climb." },
    ],
  },
];

export function itineraryCollectionPath(slug: string) {
  return itineraryCollectionsPath + "/" + slug;
}
