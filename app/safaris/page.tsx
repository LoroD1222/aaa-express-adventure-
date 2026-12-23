import { Catalog } from "@/components/catalog";
import { SeasonPlanner } from "@/components/season";
import { Hero, SiteMain } from "@/components/shell";
import { Action, Promo } from "@/components/ui";
import { itineraryCollectionsPath } from "@/lib/itinerary-collections";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { todayInArusha } from "@/lib/booking-date";
import { safariVehiclePhoto } from "@/lib/site";
import { getTripContent, withListingPhotos } from "@/lib/trip-content";
import "./listing.css";

export const metadata = seo(
  "Tanzania Safari Packages & Adventures",
  "Compare Tanzania safari packages, including northern circuit lodge safaris, southern fly-in trips, budget camping and cultural journeys from Arusha.",
  "/safaris",
  safariVehiclePhoto.src,
);

export default async function SafarisPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string | string[] }>;
}) {
  const [{ type }, { catalog, records }] = await Promise.all([searchParams, getTripContent()]);
  const circuit = typeof type === "string" ? type : undefined;
  const listing = withListingPhotos(catalog, records);
  return (
    <SiteMain className="safari-listing">
      <BreadcrumbSchema items={[["Safaris", "/safaris"]]} />
      <Hero
        node="84:500"
        image={safariVehiclePhoto.src}
        imageAlt={safariVehiclePhoto.alt}
        imageSizes="(max-width: 1020px) 1000px, 122vw"
        imageQuality={85}
        title="Tanzania safaris"
        emphasis="& adventures."
        description="Wildlife safaris, Kilimanjaro treks, cultural journeys and day trips, all planned by our local team in Arusha."
        crumb="Safaris & tours"
        size="listing-hero"
      >
        <div className="actions">
          <Action href={itineraryCollectionsPath} variant="secondary">Compare itineraries by length</Action>
        </div>
      </Hero>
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
