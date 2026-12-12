import publishedTrips from "./live-trips.json" with { type: "json" };
import tripPhotographyCovers from "./itinerary-photography-covers.json" with { type: "json" };
import legacyTripCardPhotos from "./trip-card-photos.json" with { type: "json" };
import { tripCoverPhotos, type ItineraryPhoto } from "./itinerary-photos";

const itineraryCovers: Partial<Record<string, ItineraryPhoto>> = tripPhotographyCovers;
const tripCardPhotos: Partial<Record<string, Trip["cardPhoto"]>> = legacyTripCardPhotos;

export const origin = "https://www.aaaexpressadventure.com";
export const company = "AAA Express Adventure Ltd";
export const mobile = "+255 784 281 316";
export const office = "+255 27 254 5823";
export const email = "info@aaaexpressadventure.com";
export const address =
  "KKKT Building, Ground Floor, Suite 4, India Street, Arusha 23101";
export const tripadvisor =
  "https://www.tripadvisor.com/Attraction_Review-g297913-d7146000-Reviews-AAA_Express_Adventure-Arusha_Arusha_Region.html";
export const tripadvisorReviewCount = 136;
export const tato = "https://tatotz.org/portfolio/aaa-express-adventure-ltd/";
export const maps =
  "https://www.google.com/maps/search/?api=1&query=AAA+Express+Adventure+India+Street+Arusha";
export const safariBookings = "https://www.safaribookings.com/p842";
export function whatsapp(
  message = "Hello AAA Express Adventure, I’d like help planning a Tanzania trip.",
) {
  return "https://wa.me/255784281316?text=" + encodeURIComponent(message);
}
export function asset(node: string, name: string, extension = "webp") {
  return "/figma/" + node.replace(":", "-") + "/" + name + "." + extension;
}
export const logo = asset("9:69", "imgAaaLogo");
export const tripadvisorLogo = asset("9:69", "imgLogoTripadvisor");
export const safariVehiclePhoto = {
  src: "/day-trips/safari-vehicle.webp",
  alt: "Two people standing beside an AAA Express Adventure safari vehicle",
};

export const circuits = [
  "Northern circuit",
  "Southern circuit",
  "Mountains",
  "Beach & islands",
] as const;
type Circuit = (typeof circuits)[number];
export type DestinationSlug =
  | "serengeti"
  | "ngorongoro"
  | "tarangire"
  | "lake-manyara"
  | "arusha-national-park"
  | "kilimanjaro"
  | "zanzibar"
  | "mikumi"
  | "nyerere";

export type Destination = {
  slug: DestinationSlug;
  name: string;
  short: string;
  circuit: Circuit;
  image: string;
  description: string;
  detail: string;
  tags: string[];
};
export const destinations: Destination[] = [
  {
    slug: "serengeti",
    name: "Serengeti National Park",
    short: "Serengeti",
    circuit: "Northern circuit",
    image: "SerengetiNationalPark",
    description: "Endless grasslands, big wildlife and the Great Migration.",
    detail:
      "In the central Serengeti, granite kopjes break up the open plains around Seronera. Head north toward the Mara River in the crossing season or south toward Ndutu when the herds gather to calve. Leave enough days to explore the area that suits your travel month.",
    tags: ["Great Migration", "Big cats", "Game drives"],
  },
  {
    slug: "ngorongoro",
    name: "Ngorongoro Crater",
    short: "Ngorongoro Crater",
    circuit: "Northern circuit",
    image: "NgorongoroCrater",
    description: "Wildlife inside a vast volcanic crater.",
    detail:
      "Descend from the forested rim into an open caldera with lakes, grassland and woodland. Starting early gives you time for a game drive before climbing back to the rim or continuing toward Karatu.",
    tags: ["Crater floor", "Wildlife", "Northern circuit"],
  },
  {
    slug: "tarangire",
    name: "Tarangire National Park",
    short: "Tarangire",
    circuit: "Northern circuit",
    image: "TarangireNationalPark",
    description: "Elephant herds and giant baobabs.",
    detail:
      "Follow the Tarangire River through baobab country. In the drier months, the river draws elephants and other wildlife, making Tarangire a rewarding first stop on a safari from Arusha.",
    tags: ["Elephants", "Baobabs", "Arusha departure"],
  },
  {
    slug: "lake-manyara",
    name: "Lake Manyara",
    short: "Lake Manyara",
    circuit: "Northern circuit",
    image: "LakeManyara",
    description: "Tree-climbing lions and flamingo shores.",
    detail:
      "Explore the groundwater forest beneath the Rift Valley escarpment, then look out across the lake. Wildlife and water levels change by season. The park pairs easily with Tarangire and Ngorongoro.",
    tags: ["Rift Valley", "Birdwatching", "Groundwater forest"],
  },
  {
    slug: "arusha-national-park",
    name: "Arusha National Park",
    short: "Arusha National Park",
    circuit: "Northern circuit",
    image: "ArushaNationalPark",
    description: "Giraffes, Mount Meru and forest walks.",
    detail:
      "Set out from Arusha for the Momella Lakes, the slopes of Mount Meru and the forests around Ngurdoto Crater. Ask about a guided walk or a game drive if you have a day before a longer safari.",
    tags: ["Day trips", "Mount Meru", "Forest walks"],
  },
  {
    slug: "kilimanjaro",
    name: "Mount Kilimanjaro",
    short: "Mount Kilimanjaro",
    circuit: "Mountains",
    image: "MountKilimanjaro",
    description: "Climb through every zone to Africa’s roof.",
    detail:
      "A Kilimanjaro trek moves from forest to open moorland and high-altitude terrain. Route choice affects the ascent profile and time to acclimatize. Our team can help compare Lemosho and Machame against your dates and hiking experience.",
    tags: ["Lemosho", "Machame", "Guided trekking"],
  },
  {
    slug: "zanzibar",
    name: "Zanzibar Archipelago",
    short: "Zanzibar",
    circuit: "Beach & islands",
    image: "ZanzibarArchipelago",
    description: "White sand, Stone Town and Swahili culture.",
    detail:
      "Spend time in Stone Town before continuing to the coast. Ask our Arusha team to coordinate a beach stay and onward transfers with a mainland safari or Kilimanjaro trek.",
    tags: ["Stone Town", "Beach holiday", "Swahili culture"],
  },
  {
    slug: "mikumi",
    name: "Mikumi National Park",
    short: "Mikumi",
    circuit: "Southern circuit",
    image: "MikumiNationalPark",
    description: "Easy flying safaris to the wild south.",
    detail:
      "Search the Mkata floodplain for grazing herds and elephants. A short flying safari can fit into a Zanzibar holiday, subject to flight schedules and availability.",
    tags: ["Fly-in safari", "Game drives", "Southern Tanzania"],
  },
  {
    slug: "nyerere",
    name: "Nyerere National Park",
    short: "Nyerere",
    circuit: "Southern circuit",
    image: "NyerereNationalPark",
    description: "Boat safaris on the Rufiji River.",
    detail:
      "Explore the Rufiji River and the woodlands and floodplains of southern Tanzania. Ask our team which combinations of boat outings and game drives work for your dates.",
    tags: ["Rufiji River", "Boat safari", "Southern Tanzania"],
  },
];
export const destinationImage = (d: Destination) =>
  asset("96:1126", "imgDestination" + d.image);

export type Trip = {
  slug: string;
  title: string;
  days: number;
  type: string;
  budget: string;
  stay: string;
  activity: string;
  image: string;
  alt: string;
  cardPhoto?: Pick<ItineraryPhoto, "src" | "alt"> & {
    position?: string;
    highQuality?: boolean;
  };
  description: string;
  parks: string[];
};
const originalTrips: Trip[] = [
  {
    slug: "tarangire-serengeti-ngorongoro",
    title: "Tarangire, Serengeti & Ngorongoro",
    days: 4,
    type: "Northern circuit",
    budget: "Luxury lodge",
    stay: "Lodges",
    activity: "Big Five",
    image: "",
    alt: "Lions resting in dry grass",
    description:
      "A compact northern safari that links Tarangire’s baobabs, the Serengeti plains and a game drive on the floor of Ngorongoro Crater.",
    parks: ["tarangire", "serengeti", "ngorongoro"],
  },
  {
    slug: "manyara-ngorongoro-tarangire",
    title: "Manyara, Ngorongoro & Tarangire",
    days: 3,
    type: "Northern circuit",
    budget: "Luxury lodge",
    stay: "Lodges",
    activity: "Crater drive",
    image: "1",
    alt: "Wildlife on Tanzania’s northern safari circuit",
    description:
      "Three distinct landscapes in three days, from the forest and lakeshore of Manyara to the crater floor and Tarangire’s elephant country.",
    parks: ["lake-manyara", "ngorongoro", "tarangire"],
  },
  {
    slug: "manyara-serengeti-ngorongoro",
    title: "Manyara, Serengeti & Ngorongoro",
    days: 5,
    type: "Northern circuit",
    budget: "Luxury lodge",
    stay: "Lodges",
    activity: "Big Five",
    image: "2",
    alt: "Tanzania wildlife and open plains",
    description:
      "Spend extra game-drive time in the Serengeti on a route that also visits Lake Manyara and the Ngorongoro Crater.",
    parks: ["lake-manyara", "serengeti", "ngorongoro"],
  },
  {
    slug: "serengeti-lodge-safari",
    title: "Serengeti Lodge Safari",
    days: 5,
    type: "Northern circuit",
    budget: "Mid-range",
    stay: "Lodges",
    activity: "Hippo pools",
    image: "2",
    alt: "Wildlife in the Serengeti ecosystem",
    description:
      "Stay in lodges and take time to explore the central Serengeti, from the river pools to the kopjes around Seronera.",
    parks: ["serengeti", "ngorongoro"],
  },
  {
    slug: "northern-circuit-camping",
    title: "Northern Circuit Camping",
    days: 4,
    type: "Northern circuit",
    budget: "Budget camping",
    stay: "Camping",
    activity: "Game drives",
    image: "4",
    alt: "Wildlife on the northern circuit",
    description:
      "A camping circuit through three northern parks, with early game drives and nights close to the landscape.",
    parks: ["tarangire", "serengeti", "ngorongoro"],
  },
  {
    slug: "manyara-ngorongoro-camping",
    title: "Manyara & Ngorongoro Camping",
    days: 2,
    type: "Northern circuit",
    budget: "Budget camping",
    stay: "Camping",
    activity: "Crater floor",
    image: "5",
    alt: "View across a northern Tanzania park",
    description:
      "A short camping trip from Arusha combining Lake Manyara’s forest and the volcanic basin at Ngorongoro.",
    parks: ["lake-manyara", "ngorongoro"],
  },
  {
    slug: "maasai-village-lake-natron",
    title: "Maasai Village & Lake Natron",
    days: 3,
    type: "Cultural",
    budget: "Mid-range",
    stay: "Tented camps",
    activity: "Volcano hike",
    image: "3",
    alt: "Local host in a northern Tanzania village",
    description:
      "Meet local hosts around Lake Natron and explore the Rift Valley landscape. Ask about adding a guided Ol Doinyo Lengai hike.",
    parks: [],
  },
  {
    slug: "mikumi-flying-safari",
    title: "Mikumi Flying Safari",
    days: 2,
    type: "Southern circuit",
    budget: "Mid-range",
    stay: "Fly-in",
    activity: "Game drives",
    image: "7",
    alt: "Safari wildlife in southern Tanzania",
    description:
      "Fly to Mikumi for a short wildlife break. Ask about departing from Zanzibar and how the flight times shape your game drives.",
    parks: ["mikumi"],
  },
  {
    slug: "kilimanjaro-lemosho",
    title: "Kilimanjaro · Lemosho Route",
    days: 8,
    type: "Kilimanjaro",
    budget: "Mid-range",
    stay: "Mountain camps",
    activity: "Summit day",
    image: "8",
    alt: "Kilimanjaro trekkers at Stella Point",
    description:
      "An eight-day Kilimanjaro trek that approaches from the west through forest and across the Shira Plateau, with time to acclimatize on the ascent.",
    parks: ["kilimanjaro"],
  },
  {
    slug: "kilimanjaro-machame",
    title: "Kilimanjaro · Machame Route",
    days: 7,
    type: "Kilimanjaro",
    budget: "Mid-range",
    stay: "Mountain camps",
    activity: "Summit day",
    image: "9",
    alt: "Hikers climbing Mount Kilimanjaro",
    description:
      "A seven-day guided Machame trek through several vegetation zones, with the ascent staged through mountain camps.",
    parks: ["kilimanjaro"],
  },
  {
    slug: "materuni-day-trip",
    title: "Materuni Waterfalls & Coffee",
    days: 1,
    type: "Day trips",
    budget: "Mid-range",
    stay: "No overnight",
    activity: "Waterfall",
    image: "10",
    alt: "Landscape near the foothills of Kilimanjaro",
    description:
      "Visit the slopes above Moshi for a waterfall walk and time with a local coffee producer. Confirm walking conditions and pickup with our team.",
    parks: [],
  },
  {
    slug: "northern-serengeti-river-crossing-safari",
    title: "6-Day Northern Serengeti River Crossing Safari",
    days: 6,
    type: "Northern circuit",
    budget: "Mid-range",
    stay: "Lodges",
    activity: "Great Migration",
    image: "special",
    alt: "Wildebeest gathering in the Serengeti",
    description:
      "A migration-focused safari through Tarangire, Central Serengeti, Northern Serengeti and Ngorongoro, with a full day at the Mara River.",
    parks: ["tarangire", "serengeti", "ngorongoro"],
  },
  {
    slug: "mount-meru-trek",
    title: "Mount Meru Trek",
    days: 4,
    type: "Trekking",
    budget: "Mid-range",
    stay: "Mountain huts",
    activity: "Summit day",
    image: "meru",
    alt: "Forest and mountain landscape in Arusha National Park",
    description:
      "Hike the slopes of Mount Meru in Arusha National Park on a guided ascent, with overnights in mountain huts. Ask about the three- and four-day options.",
    parks: ["arusha-national-park"],
  },
  {
    slug: "lake-eyasi-hadzabe",
    title: "Lake Eyasi & Hadzabe Cultural Visit",
    days: 3,
    type: "Cultural",
    budget: "Mid-range",
    stay: "Tented camps",
    activity: "Local hosts",
    image: "6",
    alt: "A local host pictured on a cultural visit in northern Tanzania",
    description:
      "Visit the Lake Eyasi area with a local guide and meet Hadzabe hosts who choose to share their knowledge and daily life. Ask how the visit can fit into a longer northern safari.",
    parks: [],
  },
];
const liveTripsBySlug = new Map(publishedTrips.map((trip) => [trip.slug, trip]));
const originalTripSlugs = new Set(originalTrips.map(({ slug }) => slug));
const additionalTrips = publishedTrips
  .filter(({ slug }) => !originalTripSlugs.has(slug))
  .map(({ source, aliases, ...trip }) => trip);

export const trips: Trip[] = [
  ...originalTrips.map((trip) => {
    const published = liveTripsBySlug.get(trip.slug);
    if (!published) return trip;
    return {
      ...trip,
      days: published.days,
      parks: published.parks.length ? published.parks : trip.parks,
      ...(trip.slug === "lake-eyasi-hadzabe" && {
        description: "A four-day safari from Arusha with a Ngorongoro Crater game drive, a guided Hadzabe cultural visit at Lake Eyasi, and wildlife viewing in Tarangire.",
      }),
      ...(trip.slug === "serengeti-lodge-safari" && {
        description: "Visit Lake Manyara, explore the Serengeti across three days, and finish with a Ngorongoro Crater game drive on this five-day lodge safari.",
      }),
    };
  }),
  ...additionalTrips,
].map((entry) => {
  const cardPhoto = tripCardPhotos[entry.slug];
  const trip = cardPhoto ? { ...entry, cardPhoto } : entry;
  const cover = itineraryCovers[trip.slug] ?? tripCoverPhotos[trip.slug];
  if (cover) return { ...trip, image: cover.src, alt: cover.alt };
  if (trip.image || originalTripSlugs.has(trip.slug)) return trip;
  const destination = destinations.find(({ slug }) => slug === trip.parks[0]);
  return destination
    ? { ...trip, image: destinationImage(destination), alt: destination.name }
    : trip;
});

export const tripPath = (t: Trip) => "/safaris/" + t.slug;
export function tripImage(t: Trip) {
  if (t.image.startsWith("/") || t.image.startsWith("https://")) return t.image;
  if (t.image === "special") return asset("75:311", "imgHeroImage");
  if (t.image === "meru")
    return asset("96:1126", "imgDestinationArushaNationalPark");
  return asset("84:668", "imgPhotoTour" + t.image);
}
export const featured = [
  {
    ...trips[0],
    photo: asset("9:705", "imgPhotoTour"),
    budget: "Private group",
    activity: "Game drives",
  },
  {
    ...trips[6],
    photo: asset("9:705", "imgPhotoTour1"),
    budget: "Private group",
  },
  {
    ...trips[8],
    photo: asset("9:705", "imgPhotoTour2"),
    budget: "Small group",
    stay: "Camping",
  },
];
export const riverTrip = trips[11];
export const catalogTrips = [
  ...[0, 1, 3, 6, 4, 5, 13, 7, 8, 9, 10, 11, 12, 2].map((index) => trips[index]),
  ...trips.slice(originalTrips.length),
];
export const guides = [
  {
    name: "Emily Baridi",
    image: "imgPhotoEmilyBaridi",
    role: "Driver guide",
    detail: "English · Italian · Spanish",
    experience: "Almost 10 years",
    credential: ["languages", "EN · IT · ES"],
  },
  {
    name: "Joseph Igombe",
    image: "imgPhotoJosephIgombe",
    role: "Kilimanjaro mountain guide",
    detail: "Summit treks",
    directoryRole: "Mountain & safari guide",
    experience: "12+ years",
    credential: ["summits", "100+ summits"],
  },
  {
    name: "Gabriel Mreama",
    image: "imgPhotoGabrielMreama",
    embeddedCaption: true,
    role: "Driver guide",
    detail: "English",
    experience: "Almost 7 years",
    credential: ["languages", "English"],
  },
  {
    name: "Luther",
    image: "imgPhotoLuther",
    embeddedCaption: true,
    role: "Driver guide",
    detail: "Tanzania safaris",
    experience: "Almost 10 years",
    credential: ["languages", "EN · IT · ES"],
  },
];
export const planningFaq = [
  [
    "When should I go?",
    "June to October is the dry season, popular for wildlife near water. The greener wet months bring fewer visitors and good birdwatching.",
  ],
  [
    "What does it cost?",
    "Your quote depends on the route, dates, accommodation, group size and transport. Ask the Arusha team for a current proposal.",
  ],
  [
    "Can I add Zanzibar?",
    "Yes. Pair your Tanzania safari or Kilimanjaro trek with a Zanzibar beach stay.",
  ],
];
export const parkFaq = [
  [
    "When is the best time to visit the Serengeti?",
    "June to October is popular for dry-season wildlife viewing. The herds usually gather in the south for calving early in the year, and crossings may occur between July and October.",
  ],
  [
    "How many days do I need?",
    "Two or three nights let you explore one part of the park. Add more time if you want to combine central and northern areas or travel by road.",
  ],
  [
    "Can I combine the Serengeti with Ngorongoro?",
    "Yes. Many routes use the Ngorongoro Conservation Area between Arusha and the Serengeti.",
  ],
  [
    "Do you offer flying safaris to the Serengeti?",
    "Ask us about flights into Seronera or an airstrip closer to your camp. Routes and seats depend on your dates.",
  ],
];
export const tripFaq = [
  [
    "Is airfare included in the package price?",
    "Ask your planner to confirm which flights, transfers and park fees are included in your written quote.",
  ],
  [
    "Can I book a private safari?",
    "Yes. Share the names or number of travellers and your preferred dates so we can plan a private itinerary.",
  ],
  [
    "What happens if the migration moves?",
    "Your guide follows current conditions. Herd movements and crossings depend on the rains and wildlife behaviour.",
  ],
  [
    "Can I change the accommodation?",
    "Yes. The team can propose camping, mid-range lodges or luxury stays based on the route and availability.",
  ],
  [
    "Can I combine this trip with Kilimanjaro?",
    "Yes. Tell us whether you want the trek before or after your safari, and how many days you have.",
  ],
];
export const galleryPhotos = [
  "imgGalleryMain",
  "imgThumb2",
  "imgThumb3",
  "imgThumb4",
  "imgThumb5",
].map((name) => asset("75:453", name));
export const stories = [
  {
    author: "Sarah A",
    type: "Kilimanjaro",
    title: "A first trip to Tanzania, from summit to safari",
    body: "Sarah describes reaching Kilimanjaro’s summit with encouragement from the guides, then taking a four-day wildlife safari with mid-range accommodation.",
  },
  {
    author: "Himalaya",
    type: "Kilimanjaro",
    title: "Lemosho and the northern parks",
    body: "A group of six reflects on climbing Kilimanjaro and visiting Tarangire, the Serengeti and Ngorongoro on the same trip.",
  },
  {
    author: "Tommaso D",
    type: "Wildlife safari",
    title: "Time in the parks with guide Peter",
    body: "Tommaso recalls travelling with friends and singles out the knowledge and care of their guide Peter.",
  },
  {
    author: "Tripadvisor traveller",
    type: "Cultural",
    title: "Lake Natron and Ol Doinyo Lengai",
    body: "A traveller describes a private itinerary through Lake Natron and Lake Eyasi, combined with the northern parks and an Ol Doinyo Lengai trek.",
  },
  {
    author: "Tripadvisor traveller",
    type: "Wildlife safari",
    title: "A family trip through northern Tanzania",
    body: "A parent describes a mother-and-daughter trip organised by the AAA Express Adventure team in Arusha.",
  },
];
// Wide photos need enough source pixels to fill the height of the portrait cards.
export const storyPhotos = [
  {
    name: "imgStoryTileKilimanjaroSetGuestPhoto",
    alt: "A group sharing a meal outside a safari tent",
    sizes: "(max-width: 660px) 300px, 400px",
  },
  {
    name: "imgStoryTileSunsetSetGuestPhoto",
    alt: "Two guests in a safari vehicle with elephants in the background",
    sizes: "(max-width: 660px) 300px, 350px",
  },
  {
    name: "imgStoryTileCampSetGuestPhoto",
    alt: "Two guests sitting behind a campfire",
  },
  {
    name: "imgStoryTileNgorongoroFeaturedSetGuestPhoto",
    alt: "Guests and their guide at a viewpoint in Tanzania",
    sizes: "(max-width: 660px) 440px, 590px",
  },
  {
    name: "imgStoryTileZanzibarSetGuestPhoto",
    alt: "Two guests with a zebra in the background",
  },
  {
    name: "imgStoryTileSunsetSetGuestPhoto1",
    alt: "Guests with giraffes in the background",
  },
  {
    name: "imgStoryTileKilimanjaroSetGuestPhoto1",
    alt: "A group sharing a picnic in the grass",
  },
].map(({ name, alt, sizes = "225px" }) => ({ src: asset("32:209", name), alt, sizes }));
