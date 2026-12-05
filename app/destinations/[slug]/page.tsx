import { notFound } from "next/navigation";
import Link from "next/link";
import "./serengeti.css";
import { SerengetiGuide, SerengetiPromo } from "@/components/serengeti-guide";
import { serengetiFaq } from "@/lib/serengeti-guide";
import { DestinationTile } from "@/components/catalog";
import { Hero, SiteMain } from "@/components/shell";
import {
  Action,
  Eyebrow,
  Faq,
  Photo,
  Promo,
  TripCard,
} from "@/components/ui";
import { BreadcrumbSchema, JsonLd, seo } from "@/lib/seo";
import { getTripContent } from "@/lib/trip-content";
import {
  asset,
  destinationImage,
  destinations,
  origin,
  planningFaq,
  riverTrip,
  trips,
} from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () =>
  destinations.map((d) => ({ slug: d.slug }));
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const d = destinations.find((x) => x.slug === slug);
  return d
    ? seo(
        d.name +
          (slug === "kilimanjaro" ? " Travel Guide" : " Safari & Travel Guide"),
        d.description + " " + d.detail.split(". ")[0] + ".",
        "/destinations/" + slug,
        destinationImage(d),
      )
    : {};
}
export default async function DestinationPage({ params }: Props) {
  const { slug } = await params;
  const d = destinations.find((x) => x.slug === slug);
  if (!d) notFound();
  const serengeti = slug === "serengeti";
  const path = "/destinations/" + d.slug;
  const href =
    "/inquiry?parks=" +
    encodeURIComponent(d.name) +
    (slug === "kilimanjaro" ? "&type=Kilimanjaro%20trek" : "");
  const { trips: publicTrips, bySlug } = await getTripContent();
  const publishedRiverTrip = bySlug.get(riverTrip.slug);
  const related = serengeti
    ? [trips[0], trips[3], trips[4]]
    : publicTrips.filter((t) => t.parks.includes(slug)).slice(0, 3);
  return (
    <SiteMain>
      <BreadcrumbSchema
        items={[
          ["Destinations", "/destinations"],
          [d.name, path],
        ]}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "TouristDestination",
          name: d.name,
          description: d.description,
          url: origin + path,
          image: origin + destinationImage(d),
        }}
      />
      <Hero
        node="97:1138"
        image={serengeti ? undefined : destinationImage(d)}
        title={serengeti ? "Serengeti" : d.name}
        emphasis={serengeti ? "National Park Safari." : undefined}
        description={serengeti
          ? "Experience one of Tanzania’s most iconic wildlife destinations, where vast savannas, abundant wildlife and dramatic landscapes create an unforgettable African adventure."
          : d.description}
        crumb={d.short}
        parent={["Destinations", "/destinations"]}
        size="destination-hero"
        eyebrow={d.circuit + " · Tanzania"}
      >
        <div className="actions">
          <Action href={href}>{serengeti ? "Let’s plan your safari" : "Plan a trip"}</Action>
          <Action href="#trips-here" variant="secondary">
            View trips
          </Action>
        </div>
      </Hero>
      {serengeti ? (
        <SerengetiGuide inquiryHref={href} />
      ) : (
        <>
          <section className="wrap destination-facts cards-four" aria-label="Destination facts" data-section="destination-facts">
            {[["Region", d.circuit], ...d.tags.map((tag) => ["Explore", tag])].map(([label, value]) => (
              <div className="fact-card" key={value}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </section>
          <section className="section" data-section="overview">
            <div className="wrap split">
              <div className="copy">
                <Eyebrow>{d.circuit}</Eyebrow>
                <h2>Explore {d.short}</h2>
                <p>{d.detail}</p>
                <Action href={href} variant="secondary">Ask our Arusha team</Action>
              </div>
              <div className="photo-box">
                <Photo src={destinationImage(d)} alt={d.name} />
              </div>
            </div>
          </section>
        </>
      )}
      <section
        className={serengeti ? "section serengeti-trips" : "section"}
        id="trips-here"
        data-section="trips-here"
      >
        <div className="wrap">
          <div className="catalog-heading">
            <div className="stack">
              <Eyebrow>
                {serengeti ? "Trips that visit the Serengeti" : "Plan your trip"}
              </Eyebrow>
              <h2>{serengeti ? "Serengeti National Park safari tours" : "Explore it with us"}</h2>
            </div>
            <Action href="/safaris" variant="secondary">
              View all safaris
            </Action>
          </div>
          {related.length > 0 ? (
            <div className="trip-grid">
              {related.map((t, i) => (
                <TripCard
                  key={t.slug}
                  trip={t}
                  photo={
                    serengeti
                      ? asset("97:1410", "imgPhotoTour" + (i || ""))
                      : undefined
                  }
                />
              ))}
            </div>
          ) : (
            <div className="inline-promo">
              <p>
                Tell us your dates and travel style and we’ll suggest a route
                that includes {d.short}.
              </p>
              <Action href={href}>Request a custom trip</Action>
            </div>
          )}
          {serengeti && publishedRiverTrip?.parks.includes(slug) && (
            <p className="related-feature">
              <Link href={"/safaris/" + publishedRiverTrip.slug}>
                {publishedRiverTrip.title === riverTrip.title ? "Explore the 6-day Mara River crossing safari" : publishedRiverTrip.title} →
              </Link>
            </p>
          )}
        </div>
      </section>
      {!serengeti && (
        <section className="section tone" data-section="related-destinations">
          <div className="wrap">
            <div className="section-heading">
              <Eyebrow>Explore more</Eyebrow>
              <h2>Elsewhere in Tanzania</h2>
            </div>
            <div className="cards-three">
              {destinations
                .filter((x) => x.slug !== slug)
                .slice(0, 3)
                .map((dest) => (
                  <DestinationTile key={dest.slug} destination={dest} />
                ))}
            </div>
          </div>
        </section>
      )}
      {serengeti ? (
        <>
          <Faq items={serengetiFaq} eyebrow="FAQ" compact />
          <SerengetiPromo href={href} />
        </>
      ) : (
        <>
          <Faq items={planningFaq} title="Trip planning questions" />
          <Promo node="97:1585" title="Your Tanzania story" emphasis="starts here." href={href} />
        </>
      )}
    </SiteMain>
  );
}
