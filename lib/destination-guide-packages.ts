import type { DestinationEditorial } from "./destination-editorial-model";
import type { Trip } from "./site";

const featuredByGuide: Record<string, string[]> = {
  "ngorongoro/": ["tarangire-serengeti-ngorongoro", "manyara-ngorongoro-tarangire", "ngorongoro-crater-day-trip"],
  "ngorongoro/crater-day-rules-and-timing": ["ngorongoro-crater-day-trip", "manyara-ngorongoro-tarangire"],
  "ngorongoro/beyond-the-crater": ["7-day-empakai-and-olmoti-crater-serengeti-ngorongoro", "10-day-empakai-and-olmoti-crater-serengeti-and-ngorongoro", "ngorongoro-crater-trekking-adventure"],
  "lake-manyara/": ["manyara-ngorongoro-tarangire", "manyara-serengeti-ngorongoro", "manyara-ngorongoro-camping"],
  "lake-manyara/things-to-do": ["9-day-night-game-drive-canoeing-walking-safari", "manyara-ngorongoro-tarangire"],
  "arusha-national-park/": ["mount-meru-day-hike", "9-day-night-game-drive-canoeing-walking-safari", "mount-meru-trek"],
  "arusha-national-park/day-trip": ["mount-meru-day-hike", "9-day-night-game-drive-canoeing-walking-safari"],
  "arusha-national-park/walking-and-canoeing": ["9-day-night-game-drive-canoeing-walking-safari", "mount-meru-day-hike"],
  "arusha-national-park/arusha-national-park-vs-tarangire": ["mount-meru-day-hike", "manyara-ngorongoro-tarangire"],
  "mikumi/": ["mikumi-fly-in-day-trip", "mikumi-flying-safari"],
  "zanzibar/": ["mikumi-fly-in-day-trip", "mikumi-flying-safari", "nyerere-fly-in-day-trip"],
  "kilimanjaro/": ["kilimanjaro-lemosho", "kilimanjaro-machame", "kilimanjaro-marangu-6-day"],
  "kilimanjaro/safety-and-success-rates": ["kilimanjaro-lemosho", "8-day-kilimanjaro-northern-circuit-route", "kilimanjaro-machame"],
  "serengeti/great-migration-month-by-month": ["northern-serengeti-river-crossing-safari", "15-day-tanzania-budget-safari-off-the-beaten-track"],
  "tarangire/day-trip-from-arusha": ["manyara-ngorongoro-tarangire", "tarangire-serengeti-ngorongoro"],
};

export function matchingGuidePackages(page: DestinationEditorial, trips: readonly Trip[]) {
  const preferred = page.packageSlugs?.length ? page.packageSlugs :
    (featuredByGuide[page.destination + "/" + page.slug] ?? featuredByGuide[page.destination + "/"] ?? []);
  let matches = trips.filter(trip => trip.parks.includes(page.destination));
  if (page.slug === "great-migration-month-by-month") {
    matches = matches.filter(trip => preferred.includes(trip.slug) ||
      /\b(mara river|great migration|calving|ndutu)\b/i.test(trip.title + " " + trip.activity));
  }
  if (page.destination === "tarangire" && page.slug === "day-trip-from-arusha") {
    const dayTrips = matches.filter(trip => trip.days === 1);
    if (dayTrips.length) matches = dayTrips;
  }
  return matches
    .sort((a, b) => {
      const rank = (trip: Trip) => {
        const index = preferred.indexOf(trip.slug);
        return index < 0 ? preferred.length : index;
      };
      return rank(a) - rank(b);
    })
    .slice(0, 3);
}
