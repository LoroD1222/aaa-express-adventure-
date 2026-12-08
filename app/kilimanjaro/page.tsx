import { Catalog } from "@/components/catalog";
import { Hero, SiteMain } from "@/components/shell";
import { Faq, Promo } from "@/components/ui";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { getTripContent } from "@/lib/trip-content";

const heroImage = "/kilimanjaro/road-to-kilimanjaro.webp";

export const metadata = seo(
  "Kilimanjaro Climbing Tours & Mount Meru Treks",
  "Compare guided Kilimanjaro climbing tours on the Lemosho and Machame routes, or plan a Mount Meru trek with the AAA Express Adventure team in Arusha.",
  "/kilimanjaro",
  heroImage,
);
export default async function KilimanjaroPage() {
  const { trips } = await getTripContent();
  return (
    <SiteMain className="kilimanjaro-page">
      <BreadcrumbSchema items={[["Kilimanjaro", "/kilimanjaro"]]} />
      <Hero
        node="94:952"
        image={heroImage}
        imageAlt="Snow-capped Mount Kilimanjaro beyond a dirt road and open grassland"
        imageSizes="(max-width: 850px) 850px, 100vw"
        imageQuality={85}
        title="Climb Mount"
        emphasis="Kilimanjaro."
        description="Compare Lemosho and Machame itineraries with our local mountain team, or ask us about trekking Mount Meru."
        crumb="Kilimanjaro"
      />
      <Catalog
        allowed={trips.filter(
          (t) => t.type === "Kilimanjaro" || t.type === "Trekking",
        )}
        compact
      />
      <Faq
        title="Kilimanjaro trekking questions"
        items={[
          [
            "Which route should I choose?",
            "Lemosho approaches from the west and allows more time on the trail. Machame starts on the southern side. Tell us your experience and dates so our team can walk you through both routes.",
          ],
          [
            "Can I climb Mount Meru as well?",
            "Yes. Mount Meru can be a trek on its own or an addition to a Kilimanjaro itinerary. Ask which order and pace suit your planned dates.",
          ],
          [
            "Can I add a safari after the climb?",
            "Yes. Leave time to recover and continue from Arusha to one or more of the northern parks.",
          ],
        ]}
      />
      <Promo
        node="94:1231"
        layout="planning"
        title="Plan your"
        emphasis="mountain trek."
        href="/inquiry?type=Kilimanjaro%20trek"
      />
    </SiteMain>
  );
}
