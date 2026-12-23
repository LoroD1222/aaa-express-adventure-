import Link from "next/link";
import { Catalog } from "@/components/catalog";
import { Hero, SiteMain } from "@/components/shell";
import { TravelGuidePill } from "@/components/travel-guide-links";
import { Arrow, Eyebrow, Icon, Promo } from "@/components/ui";
import { itineraryCollectionPath } from "@/lib/itinerary-collections";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { safariVehiclePhoto } from "@/lib/site";
import { getTripContent } from "@/lib/trip-content";
import { travelGuides } from "@/lib/travel-guide-links";
import "./day-trips.css";

export const metadata = seo(
  "Arusha Day Trips & Tanzania Cultural Tours",
  "Plan an Arusha National Park outing, a coffee and waterfall visit or a Tanzania cultural tour. Ask AAA Express Adventure about pickup and one-day itineraries.",
  "/day-trips",
  safariVehiclePhoto.src,
);

const ideas = [
  {
    title: "Arusha National Park",
    text: "Look for giraffes, forest wildlife and birds around the Momella Lakes.",
    href: "/destinations/arusha-national-park",
    action: "Explore the park",
    guide: travelGuides.arushaDay,
    icon: { node: "94:1094", name: "pin" },
  },
  {
    title: "Tarangire National Park",
    text: "Set out early for baobabs and elephant country on a full-day game drive.",
    href: "/destinations/tarangire",
    action: "Explore Tarangire",
    guide: travelGuides.tarangire,
    icon: { node: "105:1489", name: "season-wildlife" },
  },
  {
    title: "Tengeru coffee",
    text: "Ask about visiting a coffee producer near Arusha and seeing how the beans are prepared.",
    href: "/inquiry?type=Day%20trip",
    action: "Ask about Tengeru",
    icon: { node: "94:1094", name: "route" },
  },
];

export default async function DayTripsPage() {
  const { trips } = await getTripContent();
  const dayTrips = trips.filter((trip) => trip.days === 1 || trip.type === "Day trips" || trip.type === "Cultural");
  return (
    <SiteMain className="day-trips">
      <BreadcrumbSchema items={[["Day trips", "/day-trips"]]} />
      <Hero
        node="84:500"
        image={safariVehiclePhoto.src}
        imageAlt={safariVehiclePhoto.alt}
        imageSizes="(max-width: 900px) 920px, 100vw"
        imageQuality={85}
        title="Tanzania"
        emphasis="day trips."
        description="Spend a day in the forest, on a coffee farm or in the company of local hosts. Our Arusha team will help you plan the details."
        crumb="Day trips"
      />
      <Catalog compact listingCards allowed={dayTrips} />
      <section className="section tone day-trip-ideas" id="from-arusha" data-section="day-trip-ideas">
        <div className="wrap">
          <div className="section-heading">
            <Eyebrow>From Arusha</Eyebrow>
            <h2>Make the most of a free day</h2>
            <p>
              If you have time for an overnight safari as well,{" "}
              <Link className="inline-guide-link" href={itineraryCollectionPath("short-trips")} prefetch={false}>
                compare one- and two-day itineraries
              </Link>.
            </p>
          </div>
          <div className="cards-three">
            {ideas.map(({ title, text, href, action, icon, guide }) => (
              <article className="fact-card" key={href}>
                <span className="day-trip-idea-icon"><Icon {...icon} size={20} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
                <Link className="day-trip-idea-link" href={href} prefetch={false}>
                  {action} <Arrow />
                </Link>
                {guide && <TravelGuidePill {...guide} />}
              </article>
            ))}
          </div>
        </div>
      </section>
      <Promo
        node="84:1164"
        title="Plan a day"
        emphasis="with us."
        href="/inquiry?type=Day%20trip"
        layout="planning"
      />
    </SiteMain>
  );
}
