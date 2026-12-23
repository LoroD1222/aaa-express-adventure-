import { travelGuides, type TravelGuideLink } from "./travel-guide-links";

export const riverInclusions: [string, string[]][] = [
  [
    "Arrival & departure",
    ["Arrival and departure transfers", "Pre-safari briefing"],
  ],
  [
    "In the parks",
    [
      "Park and conservation area entry",
      "Professional driver guide",
      "4×4 safari vehicle",
      "Accommodation per package",
      "Meals as per itinerary",
      "Drinking water during game drives",
    ],
  ],
  [
    "On-trip support",
    ["Coordination with your guide", "Support with itinerary logistics"],
  ],
];
export const riverGalleryLabels = [
  "Ngorongoro Crater at dawn",
  "Wildlife on the northern circuit",
  "Safari landscape",
  "Tanzania wildlife",
  "A view of the Serengeti",
];

export const standardInclusions: [string, string[]][] = [
  [
    "Before you go",
    [
      "Pickup and transfer arrangements",
      "Trip briefing and daily plan",
    ],
  ],
  [
    "On your trip",
    [
      "Guiding and planned activities",
      "Park or site entry where applicable",
      "Accommodation, meals and water per quote",
    ],
  ],
  [
    "During your journey",
    [
      "Support with daily logistics",
      "Assistance with itinerary changes",
    ],
  ],
];

export const riverPrice = { amount: 1732, currency: "USD" } as const;
export const riverOverview = "From the baobab country of Tarangire to the riverbanks of the northern Serengeti, your guide will adapt each game drive to the season and local wildlife.";
export const standardOverview = "Tell us your dates and group size, and we’ll confirm transport, activities and accommodation before you book.";
export const riverExclusions = "Flights, transfers and park fees are covered only when listed in your written quote.";
export const riverHighlights = ["Mara River crossings", "Northern Serengeti", "Tarangire baobabs", "Ngorongoro game drive", "Local driver guide"];

export type ItineraryReadingNote = {
  day: string;
  lead: string;
  link: TravelGuideLink;
  end?: string;
};

export const tripReadingNotes: Record<string, ItineraryReadingNote | undefined> = {
  "materuni-day-trip": {
    day: "Day 1",
    lead: "If you’d like to focus on how coffee is grown and prepared, compare this outing with the",
    link: { href: "/safaris/arusha-coffee-plantation-tour", label: "Arusha coffee plantation tour" },
  },
  "arusha-coffee-plantation-tour": {
    day: "Day 1",
    lead: "If you’d like to combine a coffee visit with a waterfall walk, see the",
    link: { href: "/safaris/materuni-day-trip", label: "Materuni Waterfalls and Coffee day trip" },
  },
  "chemka-hot-springs-day-trip": {
    day: "Day 1",
    lead: "If your group would prefer a walk to a waterfall, compare a day at the springs with the",
    link: { href: "/safaris/materuni-day-trip", label: "Materuni Waterfalls and Coffee day trip" },
  },
  "serval-wildlife-day-trip": {
    day: "Day 1",
    lead: "If you’re also considering a national park outing, our",
    link: { ...travelGuides.arushaDay, label: "Arusha National Park day trip guide" },
    end: "covers options for a game drive or a guided walk",
  },
  "maasai-village-lake-natron": {
    day: "Day 1",
    lead: "If you’d like a longer walking itinerary after reading about the village visit, compare the",
    link: { href: "/safaris/4-days-maasai-bushland-trekking", label: "four-day Maasai Bushland Trek" },
  },
  "4-days-maasai-bushland-trekking": {
    day: "Day 1",
    lead: "If you’re deciding between several days on foot and a route that also visits Lake Natron, see the",
    link: { href: "/safaris/maasai-village-lake-natron", label: "Maasai Village and Lake Natron itinerary" },
  },
  "mikumi-fly-in-day-trip": {
    day: "Day 1",
    lead: "If you have time for another game drive before flying back to Zanzibar, see how the",
    link: { href: "/safaris/mikumi-flying-safari", label: "two-day Mikumi flying safari" },
    end: "uses the extra day",
  },
  "mikumi-flying-safari": {
    day: "Day 2",
    lead: "If your Zanzibar stay only leaves one free day, compare this schedule with the",
    link: { href: "/safaris/mikumi-fly-in-day-trip", label: "one-day Mikumi flying safari" },
  },
};
