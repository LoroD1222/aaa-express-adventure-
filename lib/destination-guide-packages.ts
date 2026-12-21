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
};

export function matchingGuidePackages(page: DestinationEditorial, trips: readonly Trip[]) {
  const preferred = page.packageSlugs?.length ? page.packageSlugs :
    (featuredByGuide[page.destination + "/" + page.slug] ?? featuredByGuide[page.destination + "/"] ?? []);
  return trips
    .filter(trip => trip.parks.includes(page.destination))
    .sort((a, b) => {
      const rank = (trip: Trip) => {
        const index = preferred.indexOf(trip.slug);
        return index < 0 ? preferred.length : index;
      };
      return rank(a) - rank(b);
    })
    .slice(0, 3);
}
