import type { ItineraryPlan, ItineraryStop } from "./itinerary";
import { uniqueItineraryLinks } from "./itinerary-links";
import { travelGuides as guide, type TravelGuideLink } from "./travel-guide-links";

function linksForDay(title: string, stops: ItineraryStop[], singleDay: boolean) {
  const places = [title, ...stops.map(stop => stop.name)].join(" ");
  const hasStop = (destination: string) => stops.some(stop => stop.href === "/destinations/" + destination);
  const links: TravelGuideLink[] = [];

  if (/\b(empakaa?i|olmoti|oldu[vw]ai)\b|\bngorongoro\b.*\brim\b/i.test(places)) {
    links.push(guide.highlands);
  } else if (/\bngorongoro (?:crater|game drive)\b/i.test(places)) {
    links.push(guide.craterDay, guide.craterWildlife);
  }

  if (/\b(ndutu|mara river|grumeti|northern serengeti|(?:great|wildebeest) migration)\b/i.test(places)) {
    links.push(guide.migration);
  }

  if (/\bmto wa mbu\b/i.test(places)) links.push(guide.mtoWaMbu);
  else if (/\blake manyara\b/i.test(places) || hasStop("lake-manyara")) links.push(guide.manyaraActivities);

  if (/\btarangire\b/i.test(places) || hasStop("tarangire")) {
    links.push(singleDay ? guide.tarangire : guide.tarangireWildlife);
  }

  if (/\b(arusha national park|momella|ngurdoto|mount meru)\b/i.test(places) || hasStop("arusha-national-park")) {
    links.push(/\b(canoe|canoeing|walk|walking|hike|hiking)\b/i.test(title) ? guide.arushaWalking : guide.arushaDay);
  }

  if (/\bmikumi\b/i.test(places) || hasStop("mikumi")) {
    if (/\bdar es salaam\b/i.test(places)) links.push(guide.mikumiDar);
    else if (/\bzanzibar\b/i.test(places) || hasStop("zanzibar")) links.push(guide.mikumiZanzibar);
    else links.push(guide.mikumiSeasons);
  }

  if (/\b(nyerere|selous|rufiji)\b/i.test(places) || hasStop("nyerere")) {
    if (/\bboat\b/i.test(title)) links.push(guide.nyerereBoat);
    else if (/\bwild dogs?\b/i.test(title)) links.push(guide.nyerereDogs);
    else links.push(guide.nyerereTravel);
  }

  if (/\b(stone town|spice (?:farm|tour)|jozani|prison island)\b/i.test(places)) {
    links.push(guide.zanzibarExcursions);
  } else if (/\b(zanzibar.*beach|nungwi|kendwa|paje|jambiani)\b/i.test(places)) {
    links.push(guide.zanzibarBeaches);
  }

  if (hasStop("kilimanjaro")) {
    if (/\b(uhuru|summit|acclimatisation|acclimatization|lava tower)\b/i.test(places)) links.push(guide.climbingSafety);
    else links.push(guide.climbingRoutes);
  }

  if (!links.includes(guide.migration) && (/\bserengeti\b/i.test(places) || hasStop("serengeti"))) {
    links.push(guide.serengetiWildlife);
  }

  return links;
}

export function itineraryGuideLinks(plan: ItineraryPlan, relatedPages: readonly (readonly TravelGuideLink[])[] = [], currentTrip?: string) {
  const stopsByDay = Map.groupBy(plan.stops, stop => stop.dayIndex);
  const shown = new Set<string>();
  return plan.days.map((day, index) => {
    const manual = uniqueItineraryLinks(relatedPages[index] ?? [], currentTrip);
    const automatic = linksForDay(day.title, stopsByDay.get(index) ?? [], plan.days.length === 1)
      .filter(link => !shown.has(link.href) && !manual.some(item => item.href === link.href))
      .slice(0, 2);
    for (const link of [...manual, ...automatic]) shown.add(link.href);
    return [...manual, ...automatic];
  });
}
