import { DestinationGrid } from "@/components/catalog";
import { Hero, SiteMain } from "@/components/shell";
import { Promo } from "@/components/ui";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { asset } from "@/lib/site";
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
      <Promo
        node="96:1239"
        title="Your Tanzania story"
        emphasis="starts here."
      />
    </SiteMain>
  );
}
