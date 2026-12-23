import { placePhotos, tripCoverPhotos, type ItineraryPhoto } from "./itinerary-photos";
import { asset, type DestinationSlug } from "./site";

type Photo = ItineraryPhoto;
export type DestinationSight = { title: string; description: string };
export type GuideStop = readonly [label: string, slug?: DestinationSlug];
export type GuideActivity = readonly [icon: string, title: string, description: string, photo: Photo];
export type GuideTransport = readonly [icon: string, title: string, label: string, description: string];

export type DestinationProfile = {
  hero: readonly [title: string, emphasis: string];
  idealFor: string;
  duration: string;
  location: string;
  locationNotes: string;
  mapPoint: readonly [x: number, y: number];
  via: readonly GuideStop[];
  overview: string;
  highlights: readonly [string, string, string];
  overviewPhoto?: Photo;
  secondPhoto: Photo;
  feature: {
    label: string;
    title: string;
    description: string;
    tip: string;
    photo: Photo;
  };
  sights: readonly (readonly [label: string, photo: Photo])[];
  activities: readonly GuideActivity[];
  transport: { summary: string; options: readonly GuideTransport[] };
  seasons: readonly [preferred: string, second: string, rainy: string];
  seasonPhotos?: readonly [preferred: Photo, second: Photo, rainy: Photo];
  promoPhoto?: Photo;
  stay: { text: string; options: readonly string[]; tip: string };
  faq: string[][];
};

const itineraryPhoto = (name: string, alt: string): Photo => ({
  src: "/itinerary-photos/" + name + ".webp",
  alt,
});

const craterRim = itineraryPhoto("526590d93dbb", "The wooded rim overlooking Ngorongoro Crater");
const craterFloor = itineraryPhoto("4563b86a7a82", "A zebra crossing a road on the Ngorongoro Crater floor");
const craterZebras = itineraryPhoto("fb89bd6d499c", "Two zebras on the Ngorongoro Crater floor");
const craterFlamingos = itineraryPhoto("envato/ngorongoro-flamingo-colony", "A flock of flamingos in the wetlands of Ngorongoro Crater");
const tarangireElephants = itineraryPhoto("6009700be07e", "Elephants in Tarangire National Park");
const tarangireBaobab = itineraryPhoto("34061715466a", "Baobab in Tarangire National Park");
const tarangireBird = itineraryPhoto("00dfe87db437", "Lilac-breasted roller in Tarangire National Park");
const manyaraShore = itineraryPhoto("136916022", "Pelicans and other waterbirds on Lake Manyara");
const manyaraElephant = itineraryPhoto("6f95568f99b5", "Forest elephant in Lake Manyara National Park");
const manyaraView = itineraryPhoto("23353e915353", "Lake Manyara from an escarpment viewpoint");
const arushaCrater = itineraryPhoto("6d3a520406dc", "Ngurdoto Crater in Arusha National Park");
const meru = itineraryPhoto("47e68e4d5629", "Mount Meru seen from Arusha");
const mikumiPlain = itineraryPhoto("7e751d81f9b8", "Landscape in Mikumi National Park");
const mikumiBaobab = itineraryPhoto("898a40d67848", "Baobab in Mikumi National Park");
const nyerereHippo = { src: asset("96:1126", "imgDestinationNyerereNationalPark"), alt: "Hippo beside a wooded waterway" };
const machame = tripCoverPhotos["kilimanjaro-machame"];
const lemosho = tripCoverPhotos["kilimanjaro-lemosho"];
const marangu = tripCoverPhotos["kilimanjaro-marangu-6-day"];
const coast = { src: "/inquiry/zanzibar.jpg", alt: "A small boat off the coast of Zanzibar" };
const dhow = { src: asset("96:1239", "imgPhoto"), alt: "Sailing dhow on the Indian Ocean" };
const zanzibarShore = { src: asset("96:1126", "imgDestinationZanzibarArchipelago"), alt: "Aerial view of the Zanzibar coastline" };

export const serengetiPhotos = {
  migration: itineraryPhoto("envato/serengeti-zebras-and-wildebeest-crossing", "Wildebeest and zebras crossing a river in the Serengeti"),
  balloon: itineraryPhoto("envato/serengeti-balloon-at-dawn", "Hot-air balloons above the Serengeti at dawn"),
  longRains: itineraryPhoto("8290a4b870f7", "A zebra and wildebeest grazing in green grass in the Serengeti"),
};

export const destinationSights: Record<DestinationSlug, readonly DestinationSight[]> = {
  serengeti: [
    { title: "Wildebeest and zebra", description: "Look for grazing herds on the open plains. Where you’re most likely to find the migration changes throughout the year." },
    { title: "Lions and cheetahs", description: "Ask your guide to scan rock outcrops for resting lions and open grassland for cheetahs." },
    { title: "Hippos and crocodiles", description: "Watch the rivers and pools for hippos, and look along the banks of the Mara or Grumeti for Nile crocodiles." },
  ],
  ngorongoro: [
    { title: "Zebra and wildebeest", description: "Look for herds grazing on the crater floor, with the caldera walls rising in the distance." },
    { title: "Flamingos and hippos", description: "Flamingos may gather on Lake Magadi as conditions change. Look for hippos in the crater’s freshwater pool." },
    { title: "Lions and hyenas", description: "Scan the open grasslands and the edges of Lake Magadi for lions and spotted hyenas." },
  ],
  tarangire: [
    { title: "Elephant herds", description: "The Tarangire River draws elephants during the dry months. Watch for family groups coming down to drink." },
    { title: "Baobabs and giraffes", description: "Look for giraffes browsing in the woodland and the broad trunks of baobabs along the river valleys." },
    { title: "Birds and seasonal swamps", description: "Look for raptors over open ground and ask your guide about the seasonal wetlands around Silale Swamp." },
  ],
  "lake-manyara": [
    { title: "Monkeys in the forest", description: "Watch the groundwater forest near the park entrance for blue monkeys and baboons." },
    { title: "Pelicans and flamingos", description: "Scan the lakeshore with binoculars. The species and numbers you may see change with water levels and the season." },
    { title: "Tree-climbing lions", description: "Lake Manyara is known for this behaviour. Ask your guide to check branches as well as the ground on your game drive." },
  ],
  "arusha-national-park": [
    { title: "Giraffes and zebras", description: "Search the open grassland at the foot of Mount Meru for giraffes, zebras and buffalo." },
    { title: "Colobus monkeys", description: "Look up into the forest canopy near Ngurdoto for black-and-white colobus monkeys." },
    { title: "Birdlife at the Momella Lakes", description: "Look for waterbirds along the lakeshore. Flamingos sometimes gather when conditions suit them." },
  ],
  mikumi: [
    { title: "Giraffes and zebras", description: "Scan the Mkata Floodplain for giraffes and zebras, with open views across the grassland." },
    { title: "Buffalo, elephants and lions", description: "Watch for buffalo herds and elephants on the floodplain. Your guide can also look for signs of lions." },
    { title: "Hippos and crocodiles", description: "Ask your guide about stops near suitable pools and waterways on your drive." },
  ],
  nyerere: [
    { title: "Hippos and Nile crocodiles", description: "On a Rufiji River boat safari, look for hippo pods in the water and crocodiles along the banks." },
    { title: "River birds", description: "Watch the sandbanks, channels and wooded river edges for birds during a boat outing." },
    { title: "Buffalo and African wild dogs", description: "Look for buffalo on game drives through the floodplains and woodland. African wild dogs are an occasional sighting." },
  ],
  zanzibar: [
    { title: "Stone Town", description: "Walk the narrow lanes to see carved doors, historic buildings and the Swahili waterfront." },
    { title: "Zanzibar red colobus", description: "Visit Jozani Forest to look for Zanzibar red colobus monkeys in the canopy." },
    { title: "Coast and coral reefs", description: "Sail in a dhow or take a snorkelling trip to look for reef fish when the tide and sea conditions suit." },
  ],
  kilimanjaro: [
    { title: "Montane forest", description: "The lower trails lead through a belt of mountain forest before the vegetation opens up." },
    { title: "Heath and moorland", description: "Above the forest, the trail gives way to low vegetation and broader views. Some routes cross the Shira Plateau." },
    { title: "Alpine desert and summit", description: "Higher up, the mountain becomes rocky and sparsely vegetated. Routes to Uhuru Peak climb through the summit zone." },
  ],
};

export const destinationProfiles: Record<Exclude<DestinationSlug, "serengeti">, DestinationProfile> = {
  ngorongoro: {
    hero: ["Ngorongoro", "Crater Safari."],
    idealFor: "Crater-floor wildlife and highland scenery",
    duration: "A day on the crater floor",
    location: "Northern Tanzania",
    locationNotes: "The crater lies in the Ngorongoro Conservation Area, west of the Rift Valley escarpment. Karatu is a convenient base between Lake Manyara and the crater rim.",
    mapPoint: [536, 147],
    via: [["Arusha"], ["Lake Manyara", "lake-manyara"], ["Karatu"]],
    overview: "The conservation area extends beyond the crater floor. Highland forests, volcanic rims and nearby Olduvai Gorge give you a reason to stay longer than a single game drive.",
    highlights: ["Follow the descent road into an open volcanic caldera.", "Watch for wildlife across grasslands, woodlands and wetlands.", "Combine the crater with Karatu, Lake Manyara or the Serengeti."],
    secondPhoto: craterZebras,
    feature: {
      label: "The crater floor",
      title: "From the rim into the caldera",
      description: "The drive down opens onto grasslands, woodland and wetlands. Spend time looking across the open floor before following your guide into the quieter habitats.",
      tip: "Ask for the crater descent and any highland walks to be listed separately in your itinerary so you can see how much time each one gets.",
      photo: craterFloor,
    },
    sights: [["Crater rim", craterRim], ["Zebra herds", craterZebras], ["Crater wetlands", craterFlamingos]],
    activities: [
      ["game-drives", "Drive the crater floor", "Search the grasslands and wetlands with your driver-guide.", craterZebras],
      ["landscapes", "Walk in the highlands", "Ask about a guided rim or highland walk for a different view of the volcanic landscape.", placePhotos.empakai],
      ["photography", "Visit Olduvai Gorge", "Pair the crater with a stop at the gorge to explore the region’s human origins.", placePhotos.olduvai],
    ],
    transport: {
      summary: "Usually approached by road from Arusha via Karatu.",
      options: [
        ["road", "From Arusha", "By road", "Approach through the Rift Valley and Karatu before continuing up to the rim."],
        ["road", "On the northern circuit", "Multi-park", "Include the crater between Lake Manyara or Tarangire and the Serengeti."],
      ],
    },
    seasons: [
      "Often drier, with open views across the caldera and good conditions for a crater-floor drive.",
      "Green scenery after the short rains. The crater itself remains a wildlife destination throughout the year.",
      "Rain and low cloud can change views from the rim. Keep time flexible for the descent and the road onward.",
    ],
    seasonPhotos: [
      itineraryPhoto("05dbd9e98c12", "An elephant crossing the grasslands inside Ngorongoro Crater"),
      craterZebras,
      itineraryPhoto("8954faa82e5d", "Flamingos on Lake Magadi in Ngorongoro Crater"),
    ],
    promoPhoto: itineraryPhoto("envato/ngorongoro-zebras-in-green-grass", "Zebras standing in the grass inside Ngorongoro Crater"),
    stay: { text: "Choose between staying near the crater rim or basing yourself in Karatu. A rim stay puts you closer to the descent, while Karatu works well for a wider northern circuit.", options: ["Crater-rim stays", "Karatu lodges", "Tented camps"], tip: "If the crater is your priority, ask about the drive from your lodge to the descent road. Bring a warm layer for the higher rim." },
    faq: [
      ["Can I visit the crater in one day?", "Yes. A day focused on the crater floor works well. Add time if you want to visit Olduvai Gorge or walk in the highlands."],
      ["Can I combine Ngorongoro with the Serengeti?", "Yes. They are commonly combined on northern circuit safaris, often with a stop in Karatu or Lake Manyara."],
    ],
  },
  tarangire: {
    hero: ["Tarangire", "National Park Safari."],
    idealFor: "Elephant watching, baobabs and birdlife",
    duration: "A full day or an overnight stay",
    location: "Northern Tanzania",
    locationNotes: "Tarangire lies southwest of Arusha. The Tarangire River runs through the park, with riverbanks and open woodland shaping much of a day's game viewing.",
    mapPoint: [555, 183],
    via: [["Arusha"]],
    overview: "Give yourself time to explore the baobab-studded landscape and watch what comes to the river. Tarangire works on its own as a day out or as the first park on a longer northern circuit.",
    highlights: ["Watch elephant family groups as they move through the park.", "Look for large baobabs across the woodland.", "Start a multi-park safari or do a return day trip from town."],
    secondPhoto: tarangireBaobab,
    feature: {
      label: "Along the Tarangire River",
      title: "Elephant country beneath the baobabs",
      description: "As the landscape dries, the river becomes an important water source. A patient drive gives you time to watch family groups and take in the changing scenery between stops.",
      tip: "For more time around the river, consider a night near the park and return for another drive before moving on to Lake Manyara or Ngorongoro.",
      photo: tarangireElephants,
    },
    sights: [["Elephants", tarangireElephants], ["Baobabs", tarangireBaobab], ["Woodland birds", tarangireBird]],
    activities: [
      ["game-drives", "Follow the river", "Spend time watching wildlife gather near the water on a guided drive.", tarangireElephants],
      ["photography", "Photograph the baobabs", "Look for the shapes and textures of the trees against the open woodland.", tarangireBaobab],
      ["wildlife", "Look for woodland birds", "Take binoculars and look beyond the larger animals to see what is using the trees and riverbank.", tarangireBird],
    ],
    transport: {
      summary: "Most trips start by road from Arusha.",
      options: [
        ["road", "From Arusha", "Day trip", "Drive to the park for a day of game viewing and return to Arusha."],
        ["road", "Continue north", "Multi-park", "Build in an overnight near the park before continuing to Lake Manyara or Ngorongoro."],
      ],
    },
    seasons: [
      "Drier conditions make the river an important stop for elephants and other wildlife.",
      "The woodland greens up after rain and wildlife may disperse farther from the river.",
      "Rain changes the scenery and can affect tracks. Ask which parts of the park your guide expects to use.",
    ],
    stay: { text: "A lodge or tented camp near Tarangire gives you more time in the park. Staying in Arusha works for a day trip if you prefer to keep the same base.", options: ["Safari lodges", "Tented camps", "Arusha hotels"], tip: "Check which gate your stay uses and how long the drive to your next stop will be." },
    faq: [
      ["What is Tarangire known for?", "Elephants and large baobabs are a signature of the park. The Tarangire River is especially important for wildlife in drier months."],
      ["Can I visit Tarangire from Arusha in a day?", "Yes. If you want a second drive or a slower start, a night near the park gives you more flexibility."],
    ],
  },
  "lake-manyara": {
    hero: ["Lake Manyara", "National Park Safari."],
    idealFor: "Birdwatching, forests and Rift Valley views",
    duration: "A day on the northern circuit",
    location: "Northern Tanzania",
    locationNotes: "Lake Manyara sits below the Rift Valley escarpment near Mto wa Mbu. It is a natural stop between Arusha, Tarangire and Karatu.",
    mapPoint: [546, 164],
    via: [["Arusha"], ["Mto wa Mbu"]],
    overview: "The park changes character quickly as you leave the tall groundwater forest and approach the lake. Plan a slower drive if birds and the changing habitats are a priority.",
    highlights: ["See the steep escarpment above the lake basin.", "Scan the shore for pelicans, flamingos and other waterbirds.", "Drive through tall groundwater forest near the entrance."],
    secondPhoto: manyaraElephant,
    feature: {
      label: "Forest to lakeshore",
      title: "Follow the escarpment to the water",
      description: "The escarpment frames the lake on the western side. Look out for waterbirds along the shore, then turn your attention back to the shade and wildlife of the groundwater forest.",
      tip: "The lake level affects which shoreline areas you can reach and which birds are present. Ask what your guide has been seeing around the time of your trip.",
      photo: manyaraView,
    },
    sights: [["Rift Valley views", manyaraView], ["Forest elephants", manyaraElephant], ["Lakeshore birds", manyaraShore]],
    activities: [
      ["game-drives", "Explore the groundwater forest", "Take a guided drive through the shade and look for elephants and other forest wildlife.", manyaraElephant],
      ["wildlife", "Watch the lakeshore", "Use binoculars to scan for pelicans and other birds along the water.", manyaraShore],
      ["photography", "Stop above the escarpment", "Take time for a wide view of the park from the surrounding high ground.", manyaraView],
    ],
    transport: {
      summary: "Most itineraries reach Lake Manyara by road.",
      options: [
        ["road", "From Arusha", "By road", "Follow the Rift Valley road toward Mto wa Mbu and enter near the northern end of the park."],
        ["road", "From Karatu", "Nearby base", "Visit the park on the way to or from the Ngorongoro Highlands."],
      ],
    },
    seasons: [
      "Drier months often suit a straightforward game drive. Exact shoreline access still depends on water levels.",
      "Look for greener forest and open-water birdlife, with sightings changing as the lake rises and falls.",
      "A wetter visit can bring dramatic views of the valley. Ask about road conditions and accessible areas of the park.",
    ],
    stay: { text: "Mto wa Mbu puts you near the northern entrance. Escarpment stays offer views over the valley, while Karatu works if your next day is at the crater.", options: ["Mto wa Mbu lodges", "Escarpment stays", "Karatu lodges"], tip: "Choose your base based on the next park in your itinerary and check how much transfer time day trips leave for exploring." },
    faq: [
      ["Will I see flamingos at Lake Manyara?", "Flamingo numbers change with the lake conditions. Your guide can help you look for waterbirds without relying on a particular sighting."],
      ["Which parks pair well with Lake Manyara?", "Lake Manyara combines easily with Tarangire and Ngorongoro on a northern circuit itinerary."],
    ],
  },
  "arusha-national-park": {
    hero: ["Arusha", "National Park Safari."],
    idealFor: "Giraffes, forest walks and views of Mount Meru",
    duration: "A day from Arusha",
    location: "Near Arusha, northern Tanzania",
    locationNotes: "The park is northeast of Arusha around Mount Meru. The Momella Lakes, Ngurdoto Crater and the lower slopes are different parts of the same park.",
    mapPoint: [605, 151],
    via: [["Arusha"]],
    overview: "A short drive from town brings you to forest, lakes and the lower slopes of Mount Meru. A day here can fit before a longer safari or while staying in Arusha.",
    highlights: ["Fit a wildlife visit into a day based in Arusha.", "Explore the lower slopes of Tanzania’s second-highest mountain.", "Ask about a guided walk for time outside the vehicle."],
    secondPhoto: arushaCrater,
    feature: {
      label: "On the slopes of Meru",
      title: "Explore the park beyond the road",
      description: "A guided walk gives you time to notice tracks and birds and to see the lower slopes from ground level. Or spend the day driving between the forest, lakes and open areas.",
      tip: "Ask about the guided walk separately when planning your day. Walks depend on arrangements with the park and the conditions on your visit.",
      photo: tripCoverPhotos["mount-meru-day-hike"],
    },
    sights: [["Mount Meru", meru], ["Ngurdoto Crater", arushaCrater], ["Giraffes", tripCoverPhotos["mount-meru-day-hike"]]],
    activities: [
      ["game-drives", "Look for giraffes", "Explore the park’s open areas with your guide and look along the forest edge.", tripCoverPhotos["mount-meru-day-hike"]],
      ["landscapes", "Visit Ngurdoto Crater", "Pause at a viewpoint above the forested crater as you tour the park.", arushaCrater],
      ["photography", "Photograph Mount Meru", "Look for views of the mountain when the clouds lift over the foothills.", meru],
    ],
    transport: {
      summary: "Road transfers from Arusha suit a day visit.",
      options: [
        ["road", "From Arusha", "Day trip", "Start from your hotel and return to town after a guided drive or walk."],
        ["air", "Via Kilimanjaro Airport", "Arrival day", "Stay in Arusha and schedule the park after arrival if your transfer and flight timing allow."],
      ],
    },
    seasons: [
      "Often good for drives and walking, with clearer mountain views when the skies cooperate.",
      "Expect greener forest and changeable skies. Keep a layer handy for the cooler slopes.",
      "Rain can make walking routes muddy. Confirm the plan with your guide closer to your visit.",
    ],
    stay: { text: "Arusha is the practical base for a day trip. If you are arranging a longer Mount Meru trek, discuss trail accommodation and time in town before and after the climb.", options: ["Arusha hotels", "Lodges outside town", "Mount Meru huts on treks"], tip: "If your travel day includes a flight, leave enough time for the airport transfer after the park." },
    faq: [
      ["Can I do a walking safari in Arusha National Park?", "Guided walks are available subject to park arrangements and conditions. Ask your planner to include the walk in your quote."],
      ["Is a Mount Meru trek the same as a park day trip?", "No. A day trip explores lower parts of the park. A Mount Meru climb is a separate multi-day itinerary."],
    ],
  },
  kilimanjaro: {
    hero: ["Mount Kilimanjaro", "Guided Treks."],
    idealFor: "Multi-day treks through changing landscapes",
    duration: "Depends on the route and ascent plan",
    location: "Northeastern Tanzania",
    locationNotes: "Kilimanjaro rises north of Moshi near the Kenyan border. The routes start at different gates around the base of the mountain.",
    mapPoint: [610, 125],
    via: [["Kilimanjaro Airport"], ["Moshi or Arusha"]],
    overview: "The choice of approach changes the scenery, the nights on the mountain and how the route gains elevation. Compare those details before choosing between a tented trek and a hut-based route.",
    highlights: ["Approach the high slopes from the west across the Shira Plateau.", "Gain views across the southern side of the mountain as you climb.", "Plan the ascent and equipment with your guide before setting out."],
    secondPhoto: lemosho,
    feature: {
      label: "Choose your route",
      title: "From rainforest to the high slopes",
      description: "The routes climb through forest, moorland and exposed high-altitude terrain. Look at how each one breaks up the ascent and which nights are spent in camps or huts.",
      tip: "Compare the daily itinerary, accommodation and time allowed for acclimatization with your guide before booking.",
      photo: placePhotos.uhuru,
    },
    sights: [["Machame trail", machame], ["Lemosho approach", lemosho], ["The summit zone", placePhotos.uhuru]],
    activities: [
      ["landscapes", "Trek the Lemosho approach", "Approach from the west and cross the open terrain of the Shira Plateau on your way up.", lemosho],
      ["photography", "Follow the Machame trail", "Start through forest and gain views of alpine landscapes as the route climbs.", machame],
      ["game-drives", "Compare a hut-based route", "Marangu uses mountain huts. Check the day-by-day schedule and what you need to bring.", marangu],
    ],
    transport: {
      summary: "Most treks start with a transfer from a nearby town to the route’s gate.",
      options: [
        ["air", "Fly to Kilimanjaro", "Arrival", "Plan time in Moshi or Arusha before the climb for your briefing and equipment check."],
        ["road", "Transfer to the trailhead", "Route start", "Your pickup and drive depend on which gate your chosen route uses."],
      ],
    },
    seasons: [
      "Late June to September is often a drier climbing window. Conditions still change with elevation.",
      "January and February are another popular drier window. Pack for cold higher up whatever the month.",
      "Rain around the lower slopes and snow higher up can make conditions more variable. Discuss timing with the mountain team.",
    ],
    stay: { text: "Stay in Moshi or Arusha before and after climbing. On the mountain, overnight arrangements depend on your route. Most routes are tented, while Marangu uses huts.", options: ["Moshi and Arusha hotels", "Mountain camps", "Marangu huts"], tip: "Confirm the sleeping bag, layers and equipment required for your route with the mountain team." },
    faq: [
      ["Which Kilimanjaro route should I choose?", "Compare daily distances, elevation changes, accommodation and the time allowed for acclimatization. The team can explain which published routes fit your dates."],
      ["Do I sleep in tents on Kilimanjaro?", "Most routes use tents. The Marangu route uses huts. Ask what your written quote includes."],
    ],
  },
  zanzibar: {
    hero: ["Zanzibar", "Island Escapes."],
    idealFor: "Beach stays and Swahili coastal heritage",
    duration: "Several nights after a safari or trek",
    location: "Indian Ocean, off mainland Tanzania",
    locationNotes: "Zanzibar lies offshore in the Indian Ocean. Stone Town is on the western side of Unguja, the main island, while beach stays are spread around the coast.",
    mapPoint: [696, 269],
    via: [["Mainland Tanzania"], ["Flight or ferry"]],
    overview: "Explore the lanes and waterfront of Stone Town, then choose a coast that suits your pace. A beach stay can follow a northern or southern safari, with time set aside for the island transfer.",
    highlights: ["Walk the lanes and waterfront of the historic town.", "Choose a coastline for quiet beach time or days on the water.", "Explore the island’s Swahili architecture and living markets."],
    overviewPhoto: itineraryPhoto("envato/zanzibar-muyuni-beach", "A wooden boat on the sand at Muyuni Beach, Zanzibar"),
    secondPhoto: dhow,
    feature: {
      label: "Stone Town and the coast",
      title: "Make time for Zanzibar on land and water",
      description: "Start with walking time in historic Stone Town, then head to the coast for a slower stay. You can ask about adding a dhow outing or a spice farm visit, depending on your plans.",
      tip: "Choose your beach base with tides, transfer time and the activities you want in mind. Ask which outings are practical for your dates.",
      photo: dhow,
    },
    sights: [["Indian Ocean", coast], ["Dhow sailing", dhow], ["Island coastline", zanzibarShore]],
    activities: [
      ["photography", "Explore Stone Town", "Walk the narrow lanes and waterfront to see the historic architecture and active markets.", dhow],
      ["landscapes", "Take time on the coast", "Choose your beach base around the tides and how you like to spend the day.", zanzibarShore],
      ["wildlife", "Get out on the water", "Ask about a sailing or snorkeling trip suited to the sea conditions and your plans.", coast],
    ],
    transport: {
      summary: "Reach Unguja by air or by ferry from Dar es Salaam.",
      options: [
        ["air", "Arrive by air", "Flight", "Ask your planner to coordinate time between your mainland safari flight and island transfer."],
        ["road", "Travel via Dar es Salaam", "Ferry", "Allow for the road transfer to the ferry terminal and the onward drive from Stone Town."],
      ],
    },
    seasons: [
      "Usually a drier stretch for combining beach days with time in Stone Town.",
      "January and February are another warmer window for an island stay. Check tide and sea conditions for specific outings.",
      "The long rains can change outdoor plans. Leave room for flexible walks, sightseeing and beach time.",
    ],
    stay: { text: "Split the stay between Stone Town and a beach hotel if you want both heritage and time by the water. Pick the coast based on the beach, tides and transfer arrangements.", options: ["Stone Town guesthouses", "Beach hotels", "Coastal resorts"], tip: "If you have an early flight or ferry, ask whether a final night near Stone Town would simplify the transfer." },
    faq: [
      ["Can I add Zanzibar after a Tanzania safari?", "Yes. Tell the team where your safari ends so they can plan the onward flight or ferry and the island transfer."],
      ["Should I stay in Stone Town or on the coast?", "Stone Town suits walking and heritage sights. A coastal stay gives you easier access to beach time, and you can combine both in one trip."],
    ],
  },
  mikumi: {
    hero: ["Mikumi", "National Park Safari."],
    idealFor: "Open plains and a short southern safari",
    duration: "A day trip or an overnight safari",
    location: "Southern Tanzania",
    locationNotes: "Mikumi lies in the Morogoro region of southern Tanzania. The Mkata floodplain is one of the park’s best-known game-viewing areas.",
    mapPoint: [580, 309],
    via: [["Dar es Salaam or Zanzibar"]],
    overview: "Open plains make it easy to spend time looking for wildlife between the wooded sections. Plan an overnight if you prefer to break up the transfers and have another game drive.",
    highlights: ["Ask about flights that connect with your coastal itinerary.", "Give your guide time to scan across the open floodplain.", "Include Mikumi as part of a road safari through the south."],
    secondPhoto: mikumiPlain,
    feature: {
      label: "The Mkata floodplain",
      title: "Take in Mikumi’s open country",
      description: "Game drives through the floodplain give you a broad view of the habitat. Look for grazing herds and pause at the edges of woodland where your guide spots movement.",
      tip: "If you are flying in, ask how much time the flight schedule leaves for game viewing. An overnight can give you a less compressed visit.",
      photo: mikumiPlain,
    },
    sights: [["Open plains", mikumiPlain], ["Elephants", placePhotos.mikumi], ["Baobabs", mikumiBaobab]],
    activities: [
      ["game-drives", "Drive the floodplain", "Explore the open grasslands and watch for herds as you travel between the plains and woodland.", mikumiPlain],
      ["wildlife", "Look for elephants", "Take time to watch elephant activity from the vehicle when your guide finds a group.", placePhotos.mikumi],
      ["photography", "Photograph the woodland", "Find a different perspective on the park among the baobabs and woodland edges.", mikumiBaobab],
    ],
    transport: {
      summary: "Mikumi can fit into a southern road safari or a short flying itinerary.",
      options: [
        ["road", "Approach by road", "Via Morogoro", "Allow for the journey from Dar es Salaam as part of your actual time at the park."],
        ["air", "Fly in from the coast", "Short safari", "Ask about the flying safari options and what times are available for your travel dates."],
      ],
    },
    seasons: [
      "Drier weather often suits searching across the floodplain with fewer concerns about muddy tracks.",
      "The landscape greens up and you can expect a different mix of scenery from the drier months.",
      "Rain can affect road transfers and accessible tracks. Keep time flexible and get current advice from your guide.",
    ],
    stay: { text: "A lodge or camp near Mikumi gives you time for more than one drive. Same-day flying trips work for some coastal itineraries if the schedule fits.", options: ["Safari lodges", "Tented camps", "Day-trip options"], tip: "Ask which airstrip or entrance your itinerary uses and how the transfers affect your time inside the park." },
    faq: [
      ["Can I visit Mikumi from Zanzibar?", "A flying safari may fit your island stay. Ask for available flights and the confirmed time inside the park."],
      ["Is an overnight stay worthwhile?", "An overnight can give you more time for game drives and a less hurried transfer than a same-day visit."],
    ],
  },
  nyerere: {
    hero: ["Nyerere", "National Park Safari."],
    idealFor: "Rufiji boat safaris, game drives and birdwatching",
    duration: "Several days for land and river outings",
    location: "Southern Tanzania",
    locationNotes: "Nyerere National Park is in southern Tanzania in the Rufiji River landscape. Your entrance or airstrip depends on where you stay.",
    mapPoint: [618, 357],
    via: [["Dar es Salaam or Zanzibar"], ["Park gate or airstrip"]],
    overview: "The Rufiji and its waterways are central to the experience. Plan time for a boat outing as well as game drives through woodland and open country.",
    highlights: ["Explore habitats shaped by the Rufiji River.", "Look for hippos and waterbirds with a guide on the water.", "Spend a separate day exploring the woodland by vehicle."],
    secondPhoto: placePhotos.nyerere,
    feature: {
      label: "On the Rufiji",
      title: "See the park from the river",
      description: "A boat safari lets you look along the banks for hippos, crocodiles and waterbirds. A separate drive gives you time to see habitats farther from the water.",
      tip: "Ask which boat outing is included in your quote and how it fits with the drive and transfers. Water conditions can affect the plan.",
      photo: nyerereHippo,
    },
    sights: [["Waterways", nyerereHippo], ["Elephants by the water", placePhotos.nyerere]],
    activities: [
      ["wildlife", "Take a boat safari", "Travel along the river with a guide and watch the banks and shallow water.", nyerereHippo],
      ["game-drives", "Explore by safari vehicle", "Leave time for drives through the woodland and floodplains beyond the river.", placePhotos.nyerere],
    ],
    transport: {
      summary: "You can reach the park by road or fly to a park airstrip.",
      options: [
        ["road", "From Dar es Salaam", "By road", "Confirm the road transfer to your camp or lodge and allow time for changing conditions."],
        ["air", "Fly to a park airstrip", "By air", "Ask which airstrip your camp uses and how the day’s flights connect with onward travel."],
      ],
    },
    seasons: [
      "Often a good window for combining drives and water-based viewing. Ask your camp about the river conditions.",
      "The greener landscape brings a different experience along the river and floodplain.",
      "Heavy rain can affect access and what activities are available. Check camp opening dates and transport options.",
    ],
    stay: { text: "River-area lodges and tented camps offer different access to drives and boat outings. Where you stay also determines your airstrip or road approach.", options: ["Riverside lodges", "Tented camps"], tip: "Confirm transfers and boat activity with the camp when comparing written quotes." },
    faq: [
      ["Can I combine a river safari with game drives?", "Yes. Ask your planner for a schedule with a Rufiji boat outing and separate game drives, subject to local conditions."],
      ["Do I have to fly to Nyerere?", "No. Road transfers from Dar es Salaam are an option. Flying can save time when the routing works for your itinerary."],
    ],
  },
};
