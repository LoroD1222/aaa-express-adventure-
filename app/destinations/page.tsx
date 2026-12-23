import { DestinationGrid } from "@/components/catalog";
import { Hero, SiteMain } from "@/components/shell";
import { TravelGuideLinks } from "@/components/travel-guide-links";
import { Promo } from "@/components/ui";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { asset } from "@/lib/site";
import { travelGuides } from "@/lib/travel-guide-links";
import "./destinations.css";

export const metadata = seo(
  "Tanzania Safari Destinations",
  "Explore Tanzania safari destinations from the Serengeti and Ngorongoro Crater to Mikumi, Nyerere, Mount Kilimanjaro and Zanzibar.",
  "/destinations",
  asset("96:1025", "imgHeroImage"),
);
export default function DestinationsPage() {
  return (
    <SiteMain>
      <BreadcrumbSchema items={[["Destinations", "/destinations"]]} />
      <Hero
        node="96:1025"
        title="Where we’ll"
        emphasis="take you."
        description="From the Serengeti plains to the spice island of Zanzibar, one local team covers the whole country."
        crumb="Destinations"
      />
      <DestinationGrid />
      <div className="wrap">
        <TravelGuideLinks
          label="Destination travel guides"
          links={[travelGuides.craterWildlife, travelGuides.nyerereBoat, travelGuides.zanzibarExcursions, travelGuides.climbingRoutes]}
        />
      </div>
      <Promo
        node="96:1239"
        title="Your Tanzania story"
        emphasis="starts here."
        text="Watch the herds cross the Mara River, track big cats at sunrise and create memories in one of Africa’s greatest wildernesses."
        layout="planning"
      />
    </SiteMain>
  );
}
