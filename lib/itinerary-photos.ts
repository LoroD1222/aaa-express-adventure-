export type ItineraryPhoto = {
  src: string;
  alt: string;
  caption?: string;
  position?: string;
  portrait?: boolean;
};

function livePhoto(name: string, alt: string): ItineraryPhoto {
  return { src: "/live-trips/places/" + name + ".webp", alt };
}

const meruDayHike = livePhoto("mount-meru-day-hike", "Hiker and a giraffe in Arusha National Park");
const meruTrek = livePhoto("mount-meru-trek", "Clouds below the summit of Mount Meru");
const machameRoute = livePhoto("machame-route", "Hiker among giant groundsels on Kilimanjaro's Machame Route");
const lemoshoRoute = livePhoto("lemosho-route", "Trekkers crossing rocky terrain on Kilimanjaro's Lemosho Route");
const maranguRoute = livePhoto("marangu-route", "Trekkers on the Marangu Route below Kilimanjaro's summit");
const rimWalk = livePhoto("ngorongoro-rim-walk", "Guided walk in the Ngorongoro Highlands");
export const lemoshoCampsite = livePhoto("lemosho-campsite", "Tents at a campsite on Kilimanjaro's Lemosho Route");

export const placePhotos: Readonly<Record<string, ItineraryPhoto>> = {
  materuni: livePhoto("materuni-falls", "Materuni Falls cascading through green forest"),
  chemka: livePhoto("chemka-springs", "Turquoise water at Chemka Hot Springs"),
  serval: livePhoto("serval-wildlife", "Visitor with a giraffe at Serval Wildlife"),
  mikumi: livePhoto("mikumi-flying-safari", "Elephant walking through Mikumi National Park"),
  nyerere: livePhoto("nyerere-selous", "Elephants at the water's edge in the Nyerere and Selous area"),
  natron: livePhoto("lake-natron", "Flamingos on Lake Natron"),
  lengai: livePhoto("ol-doinyo-lengai", "Ol Doinyo Lengai seen from Lake Natron"),
  empakai: livePhoto("empakai-crater", "Lake inside the forested Empakai Crater"),
  olmoti: livePhoto("olmoti-waterfalls", "Water cascading through Olmoti Crater"),
  olduvai: livePhoto("olduvai-gorge", "Layered rock and vegetation at Olduvai Gorge"),
  uhuru: livePhoto("uhuru-glacier", "Glacier near Uhuru Peak on Mount Kilimanjaro"),
  eyasi: { src: "/live-trips/46e691f08d10.webp", alt: "Flamingos on Lake Eyasi" },
  mara: { src: "/figma/75-311/imgHeroImage.webp", alt: "Wildebeest gathering in the Serengeti" },
};

const tarangire = { src: "/figma/96-1126/imgDestinationTarangireNationalPark.webp", alt: "Elephant on the grasslands of Tarangire National Park" };
const ngorongoro = { src: "/figma/96-1126/imgDestinationNgorongoroCrater.webp", alt: "View into the Ngorongoro Crater" };
const serengeti = { src: "/figma/96-1126/imgDestinationSerengetiNationalPark.webp", alt: "Lions resting under a tree in the Serengeti" };

export const tripCoverPhotos: Readonly<Record<string, ItineraryPhoto>> = {
  "13-day-tanzania-safari-and-kilimanjaro-climb": { src: "/live-trips/cd0464ba0936.webp", alt: "Climber holding the AAA Express Adventure flag on Kilimanjaro" },
  "17-day-tanzania-safari-and-kilimanjaro-climb": { src: "/live-trips/c4a997390eb1.webp", alt: "Two lions in the Tanzanian savanna" },
  "arusha-coffee-plantation-tour": livePhoto("coffee-plantation", "Ripening coffee cherries on a branch"),
  "chemka-hot-springs-day-trip": placePhotos.chemka,
  "materuni-day-trip": placePhotos.materuni,
  "mount-meru-day-hike": meruDayHike,
  "serval-wildlife-day-trip": placePhotos.serval,
  "mikumi-fly-in-day-trip": placePhotos.mikumi,
  "mikumi-flying-safari": placePhotos.mikumi,
  "nyerere-fly-in-day-trip": placePhotos.nyerere,
  "maasai-village-lake-natron": placePhotos.natron,
  "5-days-lake-natron-and-oldoinyo-lengai-safari": placePhotos.lengai,
  "9-days-maasai-land-adventure-trek-with-maasai-warriors-to-mountain-of-god": placePhotos.lengai,
  "11-day-tanzania-safari-and-ol-doinyo-lengai-climb": placePhotos.lengai,
  "11-days-tanzania-midrange-safari": placePhotos.lengai,
  "lake-eyasi-hadzabe": placePhotos.eyasi,
  "14-days-tanzania-trekking-safari": placePhotos.empakai,
  "10-day-empakai-and-olmoti-crater-serengeti-and-ngorongoro": placePhotos.empakai,
  "7-day-empakai-and-olmoti-crater-serengeti-ngorongoro": placePhotos.olmoti,
  "7-days-ngorongoro-crater-highland-adventure-trekking": rimWalk,
  "ngorongoro-crater-trekking-adventure": rimWalk,
  "4-day-ngorongoro-crater-rim-trekking-and-game-drive": rimWalk,
  "6-days-trek-ngorongoro-crater-rim-safari-lake-manyara-tarangire": rimWalk,
  "8-day-ngorongoro-crater-rim-trek-and-game-drive": rimWalk,
  "ngorongoro-crater-day-trip": ngorongoro,
  "5-days-tarangire-serengeti-ngorongoro-camping-safari": tarangire,
  "serengeti-lodge-safari": { src: "/live-trips/stays/serengeti-serena.webp", alt: "Serengeti Serena Safari Lodge" },
  "manyara-serengeti-ngorongoro": serengeti,
  "mount-meru-trek": meruTrek,
  "mount-meru-trek-3-day": meruTrek,
  "kilimanjaro-machame": machameRoute,
  "kilimanjaro-lemosho": lemoshoRoute,
  "kilimanjaro-shira": livePhoto("shira-route", "Hiker looking towards Kilimanjaro from the Shira Plateau"),
  "kilimanjaro-marangu-5-day": maranguRoute,
  "kilimanjaro-marangu-6-day": maranguRoute,
  "kilimanjaro-machame-6-day": machameRoute,
  "kilimanjaro-rongai": { src: "/live-trips/e86a8aee8e47.webp", alt: "Group of climbers at the Kilimanjaro summit sign" },
  "kilimanjaro-umbwe": livePhoto("umbwe-route", "Hikers on rocky ground on Kilimanjaro's Umbwe Route"),
};

export const stayExamples = {
  tarangire: {
    ...livePhoto("sangaiwe", "Sangaiwe Tented Camp near Tarangire"),
    caption: "Sangaiwe Tented Camp · example stay",
  },
  ngorongoro: {
    ...livePhoto("lemala-ngorongoro", "Lemala Ngorongoro Tented Camp"),
    caption: "Lemala Ngorongoro Tented Camp · example stay",
  },
};
