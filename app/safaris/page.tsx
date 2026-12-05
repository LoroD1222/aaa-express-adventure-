import { Catalog } from "@/components/catalog";
import { SeasonPlanner } from "@/components/season";
import { Hero, SiteMain } from "@/components/shell";
import { Promo } from "@/components/ui";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { todayInArusha } from "@/lib/booking-date";
import { asset } from "@/lib/site";
import { getTripContent } from "@/lib/trip-content";

export const metadata = seo(
  "Tanzania Safari Packages & Adventures",
  "Compare Tanzania safari packages, including northern circuit lodge safaris, southern fly-in trips, budget camping and cultural journeys from Arusha.",
  "/safaris",
  asset("84:500", "imgHeroImage"),
);
export default async function SafarisPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string | string[] }>;
}) {
  const [{ type }, { catalog }] = await Promise.all([searchParams, getTripContent()]);
  const circuit = typeof type === "string" ? type : undefined;
  return (
    <SiteMain>
      <BreadcrumbSchema items={[["Safaris", "/safaris"]]} />
      <Hero
        node="84:500"
        title="Tanzania safaris"
        emphasis="& adventures."
        description="Wildlife safaris, Kilimanjaro treks, cultural journeys and day trips, all planned by our local team in Arusha."
        crumb="Safaris"
        size="listing-hero"
      />
      <Catalog key={circuit} initialType={circuit} allowed={catalog} />
      <SeasonPlanner initialMonth={todayInArusha().slice(0, 7)} />
      <Promo
        node="84:1164"
        title="Your Tanzania story"
        emphasis="starts here."
      />
    </SiteMain>
  );
}
