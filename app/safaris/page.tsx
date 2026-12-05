import { Catalog } from "@/components/catalog";
import { SeasonPlanner } from "@/components/season";
import { Hero, SiteMain } from "@/components/shell";
import { Promo } from "@/components/ui";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { todayInArusha } from "@/lib/booking-date";
import { asset } from "@/lib/site";
import { getTripContent } from "@/lib/trip-content";
import "./listing.css";

export const metadata = seo(
  "Tanzania Safari Packages & Adventures",
  "Compare Tanzania safari packages, including northern circuit lodge safaris, southern fly-in trips, budget camping and cultural journeys from Arusha.",
  "/safaris",
  asset("84:500", "imgHeroImage"),
);

const listingPhotos: Record<string, [string, string]> = {
  "tarangire-serengeti-ngorongoro": ["imgPhotoTour", "Lion resting in dry grass"],
  "manyara-ngorongoro-tarangire": ["imgPhotoTour1", "Ngorongoro Crater from above"],
  "serengeti-lodge-safari": ["imgPhotoTour2", "Hippopotamus beside a shaded pool"],
  "maasai-village-lake-natron": ["imgPhotoTour3", "A Maasai guide in a village"],
  "northern-circuit-camping": ["imgPhotoTour4", "Giraffe on the northern safari circuit"],
  "manyara-ngorongoro-camping": ["imgPhotoTour5", "Herd grazing on open grassland"],
  "lake-eyasi-hadzabe": ["imgPhotoTour6", "Traveller looking out from a safari vehicle"],
  "mikumi-flying-safari": ["imgPhotoTour7", "Elephant crossing a safari track"],
  "kilimanjaro-lemosho": ["imgPhotoTour8", "Hikers at Stella Point on Kilimanjaro"],
  "kilimanjaro-machame": ["imgPhotoTour9", "Hikers at a Kilimanjaro mountain camp"],
  "materuni-day-trip": ["imgPhotoTour10", "Materuni Waterfalls"],
};

export default async function SafarisPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string | string[] }>;
}) {
  const [{ type }, { catalog, records }] = await Promise.all([searchParams, getTripContent()]);
  const circuit = typeof type === "string" ? type : undefined;
  const listing = catalog.map((trip) => {
    const photo = listingPhotos[trip.slug];
    if (!photo || records.get(trip.slug)?.cover) return trip;
    return { ...trip, image: asset("84:668", photo[0]), alt: photo[1] };
  });
  return (
    <SiteMain className="safari-listing">
      <BreadcrumbSchema items={[["Safaris", "/safaris"]]} />
      <Hero
        node="84:500"
        title="Tanzania safaris"
        emphasis="& adventures."
        description="Wildlife safaris, Kilimanjaro treks, cultural journeys and day trips, all planned by our local team in Arusha."
        crumb="Safaris & tours"
        size="listing-hero"
      />
      <Catalog key={circuit} initialType={circuit} allowed={listing} />
      <SeasonPlanner initialMonth={todayInArusha().slice(0, 7)} />
      <Promo
        node="84:1164"
        title="Your Tanzania story"
        emphasis="starts here."
        text="Watch the herds cross the Mara River, track big cats at sunrise and create memories in one of Africa’s greatest wildernesses."
        layout="planning"
      />
    </SiteMain>
  );
}
