import { asset, destinationImage, destinations, type Trip } from "./site";
import publishedItineraries from "./live-itineraries.json" with { type: "json" };
import tripPhotography from "./itinerary-photography.json" with { type: "json" };
import { lemoshoCampsite, placePhotos, stayExamples, tripCoverPhotos, type ItineraryPhoto } from "./itinerary-photos";

export const itineraryPhotography: Partial<Record<string, {
  overview?: ItineraryPhoto[];
  inclusions?: ItineraryPhoto;
  days?: (ItineraryPhoto & { replacesBundledImage?: string } | null)[];
}>> = tripPhotography;
export type { ItineraryPhoto } from "./itinerary-photos";

type Coordinate = readonly [latitude: number, longitude: number];
type Place = { name: string; point: Coordinate; destination?: string };
const places: Record<string, Place> = {
  arusha: { name: "Arusha", point: [-3.3869, 36.683] },
  airport: { name: "Kilimanjaro International Airport", point: [-3.4293, 37.0745] },
  tarangire: { name: "Tarangire National Park", point: [-3.8333, 36], destination: "tarangire" },
  serengeti: { name: "Serengeti National Park", point: [-2.442, 34.821], destination: "serengeti" },
  mara: { name: "Mara River, Northern Serengeti", point: [-1.56, 34.72], destination: "serengeti" },
  ngorongoro: { name: "Ngorongoro Crater", point: [-3.1618, 35.5877], destination: "ngorongoro" },
  manyara: { name: "Lake Manyara National Park", point: [-3.4714, 35.8172], destination: "lake-manyara" },
  natron: { name: "Lake Natron", point: [-2.57, 36.03] },
  lengai: { name: "Ol Doinyo Lengai", point: [-2.764, 35.914] },
  eyasi: { name: "Lake Eyasi", point: [-3.6, 35.03] },
  mikumi: { name: "Mikumi National Park", point: [-7.35, 37.29], destination: "mikumi" },
  zanzibar: { name: "Zanzibar Airport", point: [-6.222, 39.225], destination: "zanzibar" },
  materuni: { name: "Materuni Village", point: [-3.238, 37.658] },
  machame: { name: "Machame Camp", point: [-3.1068, 37.2827], destination: "kilimanjaro" },
  mti: { name: "Mti Mkubwa Camp", point: [-3.0869, 37.2423], destination: "kilimanjaro" },
  shira: { name: "Shira Camp", point: [-3.0952, 37.3107], destination: "kilimanjaro" },
  shira1: { name: "Shira 1 Camp", point: [-3.0738, 37.2964], destination: "kilimanjaro" },
  shira2: { name: "Shira 2 Camp", point: [-3.0909, 37.3244], destination: "kilimanjaro" },
  lava: { name: "Lava Tower", point: [-3.0678, 37.3398], destination: "kilimanjaro" },
  barranco: { name: "Barranco Camp", point: [-3.0966, 37.3292], destination: "kilimanjaro" },
  karanga: { name: "Karanga Camp", point: [-3.1111, 37.3502], destination: "kilimanjaro" },
  barafu: { name: "Barafu Camp", point: [-3.0991, 37.3701], destination: "kilimanjaro" },
  uhuru: { name: "Uhuru Peak", point: [-3.0763, 37.3533], destination: "kilimanjaro" },
  mweka: { name: "Mweka Camp", point: [-3.1641, 37.3491], destination: "kilimanjaro" },
  mwekaGate: { name: "Mweka Gate", point: [-3.2197, 37.3397], destination: "kilimanjaro" },
  momella: { name: "Momella Gate", point: [-3.237, 36.829], destination: "arusha-national-park" },
  miriakamba: { name: "Miriakamba Hut", point: [-3.237, 36.787], destination: "arusha-national-park" },
  saddle: { name: "Saddle Hut", point: [-3.239, 36.765], destination: "arusha-national-park" },
  socialist: { name: "Socialist Peak", point: [-3.246, 36.75], destination: "arusha-national-park" },
  arushaPark: { name: "Arusha National Park", point: [-3.248, 36.807], destination: "arusha-national-park" },
  nyerere: { name: "Nyerere National Park", point: [-8.006, 38.197], destination: "nyerere" },
  ndutu: { name: "Ndutu", point: [-3.034, 34.997], destination: "serengeti" },
  olmoti: { name: "Olmoti Crater", point: [-3.012, 35.623], destination: "ngorongoro" },
  empakai: { name: "Empakai Crater", point: [-2.926, 35.825], destination: "ngorongoro" },
  olduvai: { name: "Olduvai Gorge", point: [-2.991, 35.352] },
  victoria: { name: "Lake Victoria, Speke Bay", point: [-2.280, 33.842] },
  chemka: { name: "Chemka Hot Springs", point: [-3.449, 37.194] },
  serval: { name: "Serval Wildlife", point: [-3.170, 37.109] },
  longido: { name: "Longido", point: [-2.728, 36.697] },
  kitumbeine: { name: "Kitumbeine", point: [-2.865, 36.192] },
  karatu: { name: "Karatu", point: [-3.344, 35.670] },
  naiyobi: { name: "Naiyobi", point: [-2.869, 35.812] },
  natronFalls: { name: "Ngare Sero Waterfalls", point: [-2.729, 35.900] },
  mandara: { name: "Mandara Hut", point: [-3.1748, 37.5126], destination: "kilimanjaro" },
  horombo: { name: "Horombo Hut", point: [-3.1408, 37.4559], destination: "kilimanjaro" },
  kibo: { name: "Kibo Hut", point: [-3.0764, 37.3887], destination: "kilimanjaro" },
  craterCamp: { name: "Kibo Crater", point: [-3.067, 37.358], destination: "kilimanjaro" },
  maranguGate: { name: "Marangu Gate", point: [-3.231, 37.523], destination: "kilimanjaro" },
  umbwe: { name: "Umbwe Cave Camp", point: [-3.175, 37.3002], destination: "kilimanjaro" },
  moir: { name: "Moir Hut", point: [-3.0448, 37.3325], destination: "kilimanjaro" },
  rongai: { name: "Rongai Cave Camp", point: [-2.997, 37.464], destination: "kilimanjaro" },
  buffalo: { name: "Buffalo Camp", point: [-3.0217, 37.3632], destination: "kilimanjaro" },
  mawenzi: { name: "Mawenzi Tarn", point: [-3.0583, 37.4457], destination: "kilimanjaro" },
  school: { name: "School Hut", point: [-3.0719, 37.3975], destination: "kilimanjaro" },
  millennium: { name: "Millennium Camp", point: [-3.1562, 37.3553], destination: "kilimanjaro" },
};

type PublishedDay = {
  label: string;
  title: string;
  description: string;
  stops: string[];
  stay?: string;
  meals?: string;
};

export type ItineraryStop = {
  name: string;
  point: Coordinate;
  description: string;
  dayIndex: number;
  label: string;
  href?: string;
};

export type StayOption = {
  name: string;
  icon: string;
  description: string;
  photos: ItineraryPhoto[];
};

const livePlans: Record<string, PublishedDay[]> = publishedItineraries;
const riverSlug = "northern-serengeti-river-crossing-safari";
const riverPlan: PublishedDay[] = [
  { label: "Day 1", title: "Arrival in Arusha", description: "Arrive at Kilimanjaro International Airport and meet our representative. Transfer to Arusha for the briefing and overnight stay.", stops: ["airport", "arusha"], stay: "Ask your planner to confirm your Arusha stay and transfers." },
  { label: "Day 2", title: "Tarangire National Park", description: "Travel from Arusha into baobab country and follow seasonal wildlife activity around the Tarangire River.", stops: ["tarangire"] },
  { label: "Day 3", title: "Ngorongoro Crater", description: "Descend into the caldera for a game drive, then continue toward the central Serengeti.", stops: ["ngorongoro"] },
  { label: "Day 4", title: "Central Serengeti", description: "Explore the kopjes, grasslands and river habitats around Seronera before heading north. Migration sightings depend on where the herds are moving that day.", stops: ["serengeti"] },
  { label: "Day 5", title: "Northern Serengeti", description: "Spend a full day with your guide around the Mara River and northern plains. The wildlife and timing of crossings vary with conditions.", stops: ["mara"] },
  { label: "Day 6", title: "Northern Serengeti to Arusha", description: "Leave the northern Serengeti and return to Arusha according to the arrangements in your confirmed itinerary.", stops: ["arusha"] },
];

const stayImages: { matches: RegExp; photos: ItineraryPhoto[] }[] = [
  { matches: /endoro lodge/i, photos: [stayPhoto("endoro-lodge", "Endoro Lodge"), stayPhoto("endoro-restaurant", "Endoro Lodge restaurant")] },
  { matches: /farm of dreams lodge/i, photos: [stayPhoto("farm-of-dreams-lodge", "Farm of Dreams Lodge"), stayPhoto("farm-of-dreams-pool", "Pool at Farm of Dreams Lodge")] },
  { matches: /serengeti heritage|heritage (?:luxury |tented )+camp/i, photos: [stayPhoto("serengeti-heritage", "Serengeti Heritage Camp")] },
  { matches: /serengeti serena/i, photos: [stayPhoto("serengeti-serena", "Serengeti Serena Safari Lodge")] },
  { matches: /planet lodge/i, photos: [stayPhoto("planet-lodge", "Planet Lodge, Arusha")] },
];

function stayPhoto(file: string, alt: string, caption?: string): ItineraryPhoto {
  return { src: "/live-trips/stays/" + file + ".webp", alt, caption };
}

const serengetiStays: readonly StayOption[] = [
  {
    name: "Safari lodge",
    icon: "premium-crown.svg",
    description: "Ask your planner about lodges in the Serengeti and room availability for your dates.",
    photos: [stayPhoto("serengeti-serena", "Serengeti Serena Safari Lodge", "Serengeti Serena Safari Lodge · example stay")],
  },
  {
    name: "Tented camp",
    icon: "signature-star.svg",
    description: "Ask your planner which tented camps are available along your Serengeti route.",
    photos: [stayPhoto("serengeti-heritage", "Serengeti Heritage Camp", "Serengeti Heritage Camp · example stay")],
  },
];

function itineraryDayPhoto(trip: Trip, day: PublishedDay, dayIndex: number): ItineraryPhoto | undefined {
  if (trip.slug === riverSlug && dayIndex === 3) {
    return { src: asset("76:324", "imgDayPhoto"), alt: "Lions resting in the Serengeti" };
  }
  if (trip.days === 1 && tripCoverPhotos[trip.slug]) return tripCoverPhotos[trip.slug];
  const photographedStop = day.stops.findLast((key) => placePhotos[key]);
  if (photographedStop) return placePhotos[photographedStop];
  if (day.stops.some((key) => ["miriakamba", "saddle", "socialist"].includes(key))) {
    return tripCoverPhotos["mount-meru-trek"];
  }
  if (trip.slug === "kilimanjaro-lemosho" && day.stops.includes("shira1")) {
    return lemoshoCampsite;
  }
  const parkStop = day.stops.findLast((key) => places[key]?.destination);
  const destination = destinations.find(({ slug }) => slug === places[parkStop ?? ""]?.destination);
  if (!destination) return;
  if (destination.slug === "kilimanjaro") {
    return trip.type === "Kilimanjaro" ? tripCoverPhotos[trip.slug] ?? {
      src: destinationImage(destination),
      alt: "Trekkers beside tents on Mount Kilimanjaro",
    } : undefined;
  }
  return { src: destinationImage(destination), alt: destination.name };
}

function itineraryStayPhotos(trip: Trip, day: PublishedDay, dayIndex: number): ItineraryPhoto[] {
  if (trip.slug === "tarangire-serengeti-ngorongoro") {
    if (dayIndex === 0) return [stayExamples.tarangire];
    if (dayIndex === 2) return [stayExamples.ngorongoro];
  }
  return stayImages.filter(({ matches }) => day.stay && matches.test(day.stay)).flatMap(({ photos }) => photos);
}

export function tripItinerary(trip: Trip) {
  const isRiverTrip = trip.slug === riverSlug;
  const sequence = isRiverTrip ? riverPlan : livePlans[trip.slug] ?? [];
  const stops: ItineraryStop[] = [];
  const days = sequence.map((day, dayIndex) => {
    const points = day.stops.map((key) => places[key]).filter(Boolean);
    const firstStop = stops.length;
    const destinationStop = points.findIndex((point) => point.destination);
    const shortDescription = day.description.split("\n\n")[0];
    for (const point of points) {
      stops.push({
        name: point.name,
        point: point.point,
        description: shortDescription.length <= 180 ? shortDescription : shortDescription.slice(0, 180).replace(/\s+\S*$/, "") + "…",
        dayIndex,
        label: day.label,
        href: point.destination ? "/destinations/" + point.destination : undefined,
      });
    }
    const stayOptions = trip.slug === "tarangire-serengeti-ngorongoro" && dayIndex === 1 ? serengetiStays : undefined;
    return {
      title: day.title,
      label: day.label,
      description: day.description,
      stay: day.stay,
      meals: day.meals,
      stayPhotos: itineraryStayPhotos(trip, day, dayIndex),
      stayOptions,
      photo: itineraryPhotography[trip.slug]?.days?.[dayIndex] ?? itineraryDayPhoto(trip, day, dayIndex),
      stopIndex: points.length ? firstStop + Math.max(destinationStop, 0) : -1,
    };
  });
  return { days, stops, duration: trip.days, initialDays: isRiverTrip ? [0, 3] : [0] };
}

export type ItineraryPlan = ReturnType<typeof tripItinerary>;
