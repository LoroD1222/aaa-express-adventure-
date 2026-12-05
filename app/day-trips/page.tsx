import Link from "next/link";
import { Catalog } from "@/components/catalog";
import { Hero, SiteMain } from "@/components/shell";
import { Action, Eyebrow, Promo } from "@/components/ui";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { asset } from "@/lib/site";
import { getTripContent } from "@/lib/trip-content";

export const metadata = seo(
  "Arusha Day Trips & Tanzania Cultural Tours",
  "Plan an Arusha National Park outing, a coffee and waterfall visit or a Tanzania cultural tour. Ask AAA Express Adventure about pickup and one-day itineraries.",
  "/day-trips",
  asset("84:500", "imgHeroImage"),
);
export default async function DayTripsPage() {
  const { trips } = await getTripContent();
  return (
    <SiteMain>
      <BreadcrumbSchema items={[["Day trips", "/day-trips"]]} />
      <Hero
        node="84:500"
        title="Tanzania"
        emphasis="day trips."
        description="Spend a day in the forest, on a coffee farm or in the company of local hosts. Our Arusha team will help you plan the details."
        crumb="Day trips"
      />
      <Catalog
        compact
        allowed={trips.filter(
          (t) => t.days === 1 || t.type === "Cultural",
        )}
      />
      <section className="section tone" data-section="day-trip-ideas">
        <div className="wrap">
          <div className="section-heading">
            <Eyebrow>From Arusha</Eyebrow>
            <h2>Make the most of a free day</h2>
          </div>
          <div className="cards-three">
            <article className="fact-card">
              <h3>Arusha National Park</h3>
              <p>
                Look for giraffes, forest wildlife and birds around the Momella
                Lakes.
              </p>
              <Link href="/destinations/arusha-national-park">
                Explore the park →
              </Link>
            </article>
            <article className="fact-card">
              <h3>Tarangire National Park</h3>
              <p>
                Set out early for baobabs and elephant country on a full-day
                game drive.
              </p>
              <Link href="/destinations/tarangire">Explore Tarangire →</Link>
            </article>
            <article className="fact-card">
              <h3>Tengeru coffee</h3>
              <p>
                Ask about visiting a coffee producer near Arusha and seeing how
                the beans are prepared.
              </p>
              <Action href="/inquiry?type=Day%20trip" variant="secondary">
                Ask about Tengeru
              </Action>
            </article>
          </div>
        </div>
      </section>
      <Promo
        node="84:1164"
        title="Plan a day"
        emphasis="with us."
        href="/inquiry?type=Day%20trip"
      />
    </SiteMain>
  );
}
