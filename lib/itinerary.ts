import { asset, destinationImage, destinations, tripImage, type Trip } from "./site";

type Coordinate = readonly [latitude: number, longitude: number];
type Place = { name: string; point: Coordinate; destination?: string };
const places = {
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
} as const satisfies Record<string, Place>;
type PlaceKey = keyof typeof places;

type Day = readonly [title: string, description: string, stops: readonly PlaceKey[], stay?: string, meals?: string];
const tarangire: Day = ["Arusha to Tarangire National Park", "Leave Arusha for a picnic lunch and a game drive through Tarangire’s baobab country. Look for elephants and other wildlife along the river before continuing to your stay.", ["arusha", "tarangire"], "Safari accommodation after the game drive", "Lunch and dinner"];
const serengetiFromTarangire: Day = ["Tarangire to Serengeti National Park", "Visit a Maasai community in the morning, then cross the Ngorongoro highlands to begin game viewing on the Serengeti plains.", ["serengeti"], "Lodge or tented camp in the Serengeti", "Breakfast"];
const serengetiToCrater: Day = ["Serengeti game drive to Ngorongoro", "Set out for an early Serengeti game drive before travelling toward Ngorongoro. Ask about an optional visit to Olduvai Gorge on the way to your stay near the crater rim.", ["ngorongoro"], "Safari accommodation near the crater", "Breakfast"];
const craterToArusha: Day = ["Ngorongoro Crater to Arusha", "Descend to the crater floor for a game drive and picnic lunch. After exploring the caldera, return to Arusha to finish the safari.", ["ngorongoro", "arusha"], undefined, "Breakfast and lunch"];
const manyara: Day = ["Arusha to Lake Manyara National Park", "Travel to Lake Manyara and explore the park’s groundwater forest, woodlands and lakeshore on a game drive.", ["arusha", "manyara"], "Safari accommodation near Lake Manyara"];
const manyaraToSerengeti: Day = ["Lake Manyara to the Serengeti", "Cross the Ngorongoro Conservation Area on the way to the Serengeti. Explore the plains as you approach your accommodation.", ["serengeti"], "Safari accommodation in the Serengeti"];
const serengetiFullDay: Day = ["Serengeti National Park", "Spend a full day in the Serengeti with your guide, exploring plains, kopjes and river habitats according to wildlife activity.", ["serengeti"], "Safari accommodation in the Serengeti"];

// These schedules pair the AAA Express trip descriptions and published programmes with
// the stop coordinates used by the Golden Dream itinerary wherever the routes overlap.
const dayPlans: Record<string, readonly Day[]> = {
  "tarangire-serengeti-ngorongoro": [tarangire, serengetiFromTarangire, serengetiToCrater, craterToArusha],
  "northern-circuit-camping": [
    [tarangire[0], tarangire[1], tarangire[2], "Panorama Campsite", "Lunch and dinner"],
    [serengetiFromTarangire[0], serengetiFromTarangire[1], serengetiFromTarangire[2], "Pimbi Campsite", "Breakfast and dinner"],
    [serengetiToCrater[0], serengetiToCrater[1], serengetiToCrater[2], "Simba Campsite", "Breakfast and dinner"],
    [craterToArusha[0], "After breakfast, descend into the crater for a game drive across the grassland and wetlands. Return to Arusha later in the day.", craterToArusha[2], undefined, "Breakfast"],
  ],
  "manyara-ngorongoro-tarangire": [
    manyara,
    ["Ngorongoro Crater", "Descend into Ngorongoro for a game drive across the crater floor and explore its grassland, wetlands and woodland.", ["ngorongoro"], "Safari lodge"],
    ["Tarangire National Park to Arusha", "Spend the day in Tarangire’s baobab landscape before returning to Arusha.", ["tarangire", "arusha"]],
  ],
  "manyara-serengeti-ngorongoro": [manyara, manyaraToSerengeti, serengetiFullDay, serengetiToCrater, craterToArusha],
  "manyara-ngorongoro-camping": [
    [manyara[0], manyara[1], manyara[2], "Camping in the Lake Manyara area"],
    craterToArusha,
  ],
  "northern-serengeti-river-crossing-safari": [
    ["Arrival in Arusha", "Arrive at Kilimanjaro International Airport and meet our representative. Transfer to Arusha for the briefing and overnight stay.", ["airport", "arusha"], "Ask your planner to confirm your Arusha stay and transfers."],
    ["Tarangire National Park", "Travel from Arusha into baobab country and follow seasonal wildlife activity around the Tarangire River.", ["tarangire"]],
    ["Ngorongoro Crater", "Descend into the caldera for a game drive, then continue toward the central Serengeti.", ["ngorongoro"]],
    ["Central Serengeti", "Explore the kopjes, grasslands and river habitats around Seronera before heading north. Migration sightings depend on where the herds are moving that day.", ["serengeti"]],
    ["Northern Serengeti", "Spend a full day with your guide around the Mara River and northern plains. The wildlife and timing of crossings vary with conditions.", ["mara"]],
    ["Northern Serengeti to Arusha", "Leave the northern Serengeti and return to Arusha according to the arrangements in your confirmed itinerary.", ["arusha"]],
  ],
  "mikumi-flying-safari": [
    ["Zanzibar to Mikumi", "Fly from Zanzibar to Mikumi for wildlife viewing and a visit to a Maasai boma on the published route.", ["zanzibar", "mikumi"], "Accommodation in the Mikumi area"],
    ["Mikumi game drive and return flight", "Take another game drive in Mikumi before the return flight to Zanzibar. Your planner will confirm flight and activity times.", ["mikumi", "zanzibar"]],
  ],
  "maasai-village-lake-natron": [
    ["Arusha to the Lake Natron area", "Travel north from Arusha into the Rift Valley and meet local hosts in the Lake Natron area.", ["arusha", "natron"]],
    ["Lake Natron and local experiences", "Explore the lake landscape with a local guide and ask about the waterfall walk and the guided Ol Doinyo Lengai ascent.", ["natron", "lengai"]],
    ["Return to Arusha", "Leave the Lake Natron area for Arusha. Your planner will confirm the timing and options for the return.", ["arusha"]],
  ],
  "materuni-day-trip": [
    ["Materuni Waterfalls & Coffee", "Head into the foothills near Moshi for a guided waterfall walk and a visit with local coffee producers. Confirm your pickup point when booking.", ["materuni"]],
  ],
  "kilimanjaro-machame": [
    ["Machame Gate to Machame Camp", "Begin the climb in the rainforest and follow the trail up to Machame Camp.", ["machame"], "Machame Camp"],
    ["Machame Camp to Shira Camp", "Leave the forest for moorland and ascend onto the Shira Plateau.", ["shira"], "Shira Camp"],
    ["Shira Camp to Barranco via Lava Tower", "Climb toward Lava Tower, then descend to Barranco for the night.", ["lava", "barranco"], "Barranco Camp"],
    ["Barranco Camp to Karanga Camp", "Climb the Barranco Wall with your guide and cross to Karanga Valley.", ["karanga"], "Karanga Camp"],
    ["Karanga Camp to Barafu Camp", "Ascend through the alpine zone to Barafu and prepare for the summit stage.", ["barafu"], "Barafu Camp"],
    ["Uhuru Peak and down to Mweka", "Make the summit ascent, then descend to Mweka for the overnight stop.", ["uhuru", "mweka"], "Mweka Camp"],
    ["Mweka Camp to Mweka Gate", "Descend through the forest to the gate and meet your transfer team.", ["mwekaGate"]],
  ],
  "kilimanjaro-lemosho": [
    ["Londorossi Gate to Mti Mkubwa Camp", "Begin on the western side of Kilimanjaro and trek into the rainforest.", ["mti"], "Mti Mkubwa Camp"],
    ["Mti Mkubwa to Shira 1", "Continue out of the forest and onto the Shira Plateau.", ["shira1"], "Shira 1 Camp"],
    ["Shira 1 to Shira 2", "Cross the open plateau toward Shira 2 Camp.", ["shira2"], "Shira 2 Camp"],
    ["Shira 2 to Barranco via Lava Tower", "Ascend to the Lava Tower area and descend to Barranco Camp.", ["lava", "barranco"], "Barranco Camp"],
    ["Barranco to Karanga", "Cross the Barranco Wall and travel onward to Karanga Valley.", ["karanga"], "Karanga Camp"],
    ["Karanga to Barafu", "Continue to the high camp at Barafu to prepare for the summit ascent.", ["barafu"], "Barafu Camp"],
    ["Uhuru Peak and down to Mweka", "Climb toward Uhuru Peak and descend to Mweka Camp for the night.", ["uhuru", "mweka"], "Mweka Camp"],
    ["Mweka Camp to Mweka Gate", "Finish the descent through the rainforest and meet your transfer at the gate.", ["mwekaGate"]],
  ],
  "mount-meru-trek": [
    ["Momella Gate to Miriakamba Hut", "Enter Arusha National Park and follow your guide from Momella Gate to Miriakamba Hut.", ["momella", "miriakamba"], "Miriakamba Hut"],
    ["Miriakamba Hut to Saddle Hut", "Climb through the forest toward Saddle Hut. Ask your guide about the Little Meru walk.", ["saddle"], "Saddle Hut"],
    ["Socialist Peak and descent", "Head to Socialist Peak before descending toward Miriakamba Hut.", ["socialist", "miriakamba"], "Miriakamba Hut"],
    ["Miriakamba Hut to Momella Gate", "Finish the descent to Momella Gate for your return transfer.", ["momella"]],
  ],
};

const routePreviews: Record<string, readonly Day[]> = {
  "serengeti-lodge-safari": [
    ["Serengeti National Park", "Explore the central Serengeti’s plains, river habitats and hippo pools from safari lodges.", ["serengeti"], "Safari lodges"],
    ["Ngorongoro Crater", "Visit the crater’s grassland and wetlands on a game drive. Your planner will confirm the order and timing of the route.", ["ngorongoro"]],
  ],
  "lake-eyasi-hadzabe": [
    ["Lake Eyasi & Hadzabe Cultural Visit", "Travel into the Lake Eyasi area with a local guide to meet Hadzabe hosts. Ask about the confirmed order and stops for your three-day trip.", ["eyasi"], "Tented camp"],
  ],
};

export type ItineraryStop = {
  name: string;
  point: Coordinate;
  description: string;
  dayIndex: number;
  label: string;
  href?: string;
};

export function tripItinerary(trip: Trip) {
  const plan = dayPlans[trip.slug];
  const isRiverTrip = trip.slug === "northern-serengeti-river-crossing-safari";
  const sequence = plan ?? routePreviews[trip.slug] ?? [];
  const stops: ItineraryStop[] = [];
  for (const [dayIndex, [, description, dayStops]] of sequence.entries()) {
    for (const key of dayStops) {
      const place: Place = places[key];
      stops.push({
        name: place.name, point: place.point, description, dayIndex,
        label: (plan ? "Day " : "Stop ") + (dayIndex + 1),
        href: place.destination ? "/destinations/" + place.destination : undefined,
      });
    }
  }
  const days = sequence.map(([title, description, dayStops, stay, meals], index) => {
    const photoPlace = dayStops.map((key): Place => places[key]).find((place) => place.destination);
    const destination = destinations.find((entry) => entry.slug === photoPlace?.destination);
    const photo = isRiverTrip && index === 3
      ? { src: asset("76:324", "imgDayPhoto"), alt: "Lions resting in the Serengeti" }
      : isRiverTrip && index === 0
        ? { src: asset("76:324", "imgLodgePhotoCarousel"), alt: "Scenery around the Arusha lodge" }
        : destination
          ? { src: destinationImage(destination), alt: destination.name }
          : index === 0 ? { src: tripImage(trip), alt: trip.alt } : undefined;
    const destinationStop = stops.findIndex((stop) => stop.dayIndex === index && stop.href);
    const stopIndex = destinationStop >= 0 ? destinationStop : stops.findIndex((stop) => stop.dayIndex === index);
    const stayOptions = trip.slug === "tarangire-serengeti-ngorongoro" && index === 1
      ? serengetiStays
      : undefined;
    return { title, description, stay, meals, stayOptions, photo, stopIndex, label: (plan ? "Day " : "Stop ") + (index + 1) };
  });
  return { days, stops, dayByDay: !!plan, initialDays: isRiverTrip ? [0, 3] : [0] };
}

export type ItineraryPlan = ReturnType<typeof tripItinerary>;

export type StayOption = {
  name: string;
  icon: string;
  description: string;
};

const serengetiStays: readonly StayOption[] = [
  { name: "Safari lodge", icon: "premium-crown.svg", description: "Ask your planner about lodges in the Serengeti and room availability for your dates." },
  { name: "Tented camp", icon: "signature-star.svg", description: "Ask your planner which tented camps are available along your Serengeti route." },
];
