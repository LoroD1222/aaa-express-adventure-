export type TravelGuideLink = { label: string; href: string };

function guide(destination: string, slug: string, label: string): TravelGuideLink {
  return { label, href: "/destinations/" + destination + "/" + slug };
}

export const travelGuides = {
  migration: guide("serengeti", "great-migration-month-by-month", "Great Migration month by month"),
  serengetiWildlife: { label: "Wildlife to look for in the Serengeti", href: "/destinations/serengeti#what-to-see" },
  tarangire: guide("tarangire", "day-trip-from-arusha", "Tarangire day trip from Arusha"),
  tarangireWildlife: { label: "What to see in Tarangire", href: "/destinations/tarangire#what-to-see" },
  craterDay: guide("ngorongoro", "crater-day-rules-and-timing", "Ngorongoro crater-day rules and timing"),
  craterWildlife: guide("ngorongoro", "wildlife-guide", "Wildlife on the crater floor"),
  highlands: guide("ngorongoro", "beyond-the-crater", "Empakaai, Olduvai and the Ngorongoro highlands"),
  manyaraActivities: guide("lake-manyara", "things-to-do", "Things to do in Lake Manyara"),
  mtoWaMbu: guide("lake-manyara", "mto-wa-mbu-cultural-walk", "Mto wa Mbu cultural walk"),
  arushaDay: guide("arusha-national-park", "day-trip", "Arusha National Park day trip"),
  arushaWalking: guide("arusha-national-park", "walking-and-canoeing", "Walking and canoeing in Arusha National Park"),
  compareDayTrips: guide("arusha-national-park", "arusha-national-park-vs-tarangire", "Arusha National Park or Tarangire?"),
  mikumiZanzibar: guide("mikumi", "from-zanzibar", "Fly from Zanzibar to Mikumi"),
  mikumiDar: guide("mikumi", "from-dar-es-salaam", "Get to Mikumi from Dar es Salaam"),
  mikumiSeasons: guide("mikumi", "best-time-to-visit", "When to visit Mikumi"),
  nyerereTravel: guide("nyerere", "from-zanzibar-and-dar", "Get to Nyerere from Zanzibar or Dar es Salaam"),
  nyerereBoat: guide("nyerere", "boat-safari", "Rufiji River boat safaris"),
  nyerereDogs: guide("nyerere", "wild-dogs", "African wild dogs in Nyerere"),
  zanzibarSafari: guide("zanzibar", "safari-and-zanzibar", "Combine a safari with Zanzibar"),
  zanzibarExcursions: guide("zanzibar", "excursions", "Zanzibar excursions"),
  zanzibarBeaches: guide("zanzibar", "beaches-guide", "Choose a Zanzibar beach"),
  climbingRoutes: guide("kilimanjaro", "routes-compared", "Compare Kilimanjaro routes"),
  climbingMonths: guide("kilimanjaro", "best-time-to-climb", "When to climb Kilimanjaro"),
  climbingSafety: guide("kilimanjaro", "safety-and-success-rates", "Kilimanjaro safety and acclimatisation"),
};
