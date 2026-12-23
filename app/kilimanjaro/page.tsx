import { Catalog } from "@/components/catalog";
import { Hero, SiteMain } from "@/components/shell";
import { TravelGuideLinks } from "@/components/travel-guide-links";
import { Action, Faq, Photo, Promo } from "@/components/ui";
import { itineraryCollectionPath } from "@/lib/itinerary-collections";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { getTripContent } from "@/lib/trip-content";
import { travelGuides } from "@/lib/travel-guide-links";
import "./kilimanjaro.css";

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
      >
        <div className="actions">
          <Action href="/destinations/kilimanjaro#destination-guides" variant="secondary">Explore climbing guides</Action>
        </div>
      </Hero>
      <Catalog
        allowed={trips.filter(
          (t) => t.type === "Kilimanjaro" || t.type === "Trekking",
        )}
        compact
      />
      <div className="wrap">
        <TravelGuideLinks
          links={[
            travelGuides.climbingRoutes, travelGuides.climbingMonths, travelGuides.climbingSafety,
            { href: itineraryCollectionPath("trek-and-safari"), label: "Compare trek and safari itineraries" },
          ]}
          label="Plan your climb"
        />
      </div>
      <section className="section tone" aria-labelledby="kilimanjaro-photos">
        <div className="wrap">
          <div className="section-heading">
            <h2 id="kilimanjaro-photos">Kilimanjaro trek photos</h2>
          </div>
          <div className="kilimanjaro-photo-grid">
            <div className="photo-box">
              <Photo
                src="/kilimanjaro/trekkers-in-montane-forest.webp"
                alt="Trekkers with walking poles gathered on a forest trail"
                sizes="(max-width: 660px) 90vw, 44vw"
              />
            </div>
            <div className="photo-box">
              <Photo
                src="/kilimanjaro/marangu-gate-group.webp"
                alt="Trekkers waving in front of the Kilimanjaro National Park sign at Marangu Gate"
                sizes="(max-width: 660px) 90vw, 44vw"
              />
            </div>
          </div>
        </div>
      </section>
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
