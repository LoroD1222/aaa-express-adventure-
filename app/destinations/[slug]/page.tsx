import { notFound } from "next/navigation";
import Link from "next/link";
import "./destination-guide.css";
import { DestinationGuide } from "@/components/destination-guide";
import { DestinationGuideCards, DestinationHubArticle } from "@/components/destination-articles";
import { DestinationArticleSchema } from "@/components/destination-article-schema";
import { getDestinationEditorial } from "@/lib/destination-editorial";
import { matchingGuidePackages } from "@/lib/destination-guide-packages";
import { destinationProfiles } from "@/lib/destination-guides";
import { serengetiFaq } from "@/lib/serengeti-guide";
import { Hero, SiteMain } from "@/components/shell";
import {
  Action,
  Eyebrow,
  Faq,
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

const serengetiCardPhotos = new Map([trips[0], trips[3], trips[4]].map((trip, i) =>
  [trip.slug, asset("97:1410", "imgPhotoTour" + (i || ""))],
));

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () =>
  destinations.map((d) => ({ slug: d.slug }));
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const d = destinations.find((x) => x.slug === slug);
  if (!d) return {};
  const hub = (await getDestinationEditorial(slug)).find(page => !page.slug);
  const metadata = seo(
    hub?.title ?? d.name + (slug === "kilimanjaro" || slug === "zanzibar" ? " Travel Guide" : " Safari & Travel Guide"),
    hub?.description ?? d.description + " " + d.detail.split(". ")[0] + ".",
    "/destinations/" + slug,
    hub?.cover?.bundledPath ?? destinationImage(d),
    hub?.cover?.alt ?? d.name,
    hub,
  );
  return hub?.seoTitle ? { ...metadata, title: { absolute: hub.seoTitle } } : metadata;
}
export default async function DestinationPage({ params }: Props) {
  const { slug } = await params;
  const d = destinations.find((x) => x.slug === slug);
  if (!d) notFound();
  const serengeti = slug === "serengeti";
  const profile = d.slug === "serengeti" ? undefined : destinationProfiles[d.slug];
  const trek = slug === "kilimanjaro";
  const beach = slug === "zanzibar";
  const tripType = trek ? "trek" : beach ? "stay" : "safari";
  const tourHeading = beach
    ? "Safaris from Zanzibar"
    : `${d.name} ${trek ? "treks" : slug === "arusha-national-park" ? "tours" : "safari tours"}`;
  const path = "/destinations/" + d.slug;
  const href =
    "/inquiry?parks=" +
    encodeURIComponent(d.name) +
    (trek ? "&type=Kilimanjaro%20trek" : beach ? "&type=Beach%20holiday" : "");
  const [{ trips: publicTrips, catalog, records, bySlug }, editorial] = await Promise.all([
    getTripContent(),
    getDestinationEditorial(slug),
  ]);
  const hub = editorial.find(page => !page.slug);
  const publishedRiverTrip = bySlug.get(riverTrip.slug);
  const related = hub ? matchingGuidePackages(hub, publicTrips) : (serengeti ? catalog : publicTrips)
    .filter(t => t.parks.includes(slug) && (!trek || t.type === "Kilimanjaro"))
    .slice(0, 3);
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
      {hub && <DestinationArticleSchema page={hub} path={path} image={hub.cover?.bundledPath ?? destinationImage(d)} />}
      <Hero
        node="97:1138"
        image={serengeti ? undefined : hub?.cover?.bundledPath ?? destinationImage(d)}
        title={profile?.hero[0] ?? "Serengeti"}
        emphasis={profile?.hero[1] ?? "National Park Safari."}
        description={serengeti
          ? "Experience one of Tanzania’s most iconic wildlife destinations, where vast savannas, abundant wildlife and dramatic landscapes create an unforgettable African adventure."
          : hub?.description ?? d.description}
        crumb={d.short}
        parent={["Destinations", "/destinations"]}
        size="destination-hero"
        eyebrow={d.circuit + " · Tanzania"}
      >
        <div className="actions">
          <Action href={href}>Let’s plan your {tripType}</Action>
          <Action href="#trips-here" variant="secondary">
            View trips
          </Action>
        </div>
      </Hero>
      <DestinationGuideCards guides={editorial.filter(page => page.slug)} heading={`${d.short} travel guides`} />
      <DestinationGuide destination={d} profile={profile} inquiryHref={href} />
      <section
        className="section destination-trips"
        id="trips-here"
        data-section="trips-here"
      >
        <div className="wrap">
          <div className="catalog-heading">
            <div className="stack">
              <Eyebrow>{serengeti ? "Trips that visit the Serengeti" : beach ? "Trips from the island" : "Trips that visit this destination"}</Eyebrow>
              <h2>{tourHeading}</h2>
            </div>
            <Action href={trek ? "/kilimanjaro" : "/safaris"} variant="secondary">
              {trek ? "View all treks" : "View all safaris"}
            </Action>
          </div>
          {related.length > 0 ? (
            <div className="trip-grid">
              {related.map((t) => (
                <TripCard
                  key={t.slug}
                  trip={t}
                  featured
                  photo={serengeti && !records.get(t.slug)?.cover ? serengetiCardPhotos.get(t.slug) : undefined}
                />
              ))}
            </div>
          ) : (
            <div className="inline-promo destination-custom-trip">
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
      {hub
        ? <DestinationHubArticle guide={hub} />
        : <Faq items={profile ? [...profile.faq, planningFaq[1]] : serengetiFaq} eyebrow="FAQ" compact />}
      <Promo
        node="97:1585"
        image={profile?.promoPhoto?.src ?? profile?.feature.photo.src}
        title="Ready to experience"
        emphasis={serengeti ? "the Serengeti?" : `${d.short}?`}
        text={serengeti
          ? "Tell AAA Express Adventure your travel dates, number of travellers and the type of safari you want, and we’ll help you plan a Serengeti safari around your Tanzania trip."
          : `Tell our Arusha team your travel dates, group size and what you want to see. We’ll help you plan your ${tripType} and connect it with the rest of your Tanzania itinerary.`}
        layout="planning"
        href={href}
        primaryLabel={`Plan your ${d.short} ${tripType}`}
      />
    </SiteMain>
  );
}
