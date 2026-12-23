import Link from "next/link";
import { notFound } from "next/navigation";
import { Hero, SiteMain } from "@/components/shell";
import { TravelGuideLinks } from "@/components/travel-guide-links";
import { TripCard } from "@/components/ui";
import { itineraryCollectionPath, itineraryCollections, itineraryCollectionsPath } from "@/lib/itinerary-collections";
import { BreadcrumbSchema, JsonLd, seo } from "@/lib/seo";
import { origin, tripPath } from "@/lib/site";
import { getTripContent } from "@/lib/trip-content";
import "../itineraries.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return itineraryCollections.map(({ slug }) => ({ slug }));
}

async function getCollection({ params }: Props) {
  const { slug } = await params;
  return itineraryCollections.find(collection => collection.slug === slug);
}

export async function generateMetadata(props: Props) {
  const collection = await getCollection(props);
  if (!collection) return {};
  return seo(
    collection.title + " in Tanzania",
    collection.description,
    itineraryCollectionPath(collection.slug),
    collection.image.src,
    collection.image.alt,
  );
}

export default async function ItineraryCollectionPage(props: Props) {
  const collection = await getCollection(props);
  if (!collection) notFound();
  const { bySlug } = await getTripContent();
  const trips = collection.trips.flatMap(({ slug, comparison }) => {
    const trip = bySlug.get(slug);
    return trip ? [{ trip, comparison }] : [];
  });
  const otherCollections = itineraryCollections.filter(other => other.slug !== collection.slug);

  return (
    <SiteMain className="itinerary-collections">
      <BreadcrumbSchema items={[
        ["Tanzania itineraries", itineraryCollectionsPath],
        [collection.title, itineraryCollectionPath(collection.slug)],
      ]} />
      {trips.length > 0 && (
        <JsonLd value={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: collection.title,
          itemListElement: trips.map(({ trip }, index) => ({
            "@type": "ListItem", position: index + 1, url: origin + tripPath(trip), name: trip.title,
          })),
        }} />
      )}
      <Hero
        node="84:500"
        image={collection.image.src}
        imageAlt={collection.image.alt}
        title={collection.title}
        description={collection.description}
        crumb={collection.title}
        parent={["Itineraries", itineraryCollectionsPath]}
        eyebrow={collection.duration}
      />
      <section className="section wrap itinerary-collection-results" aria-labelledby="available-itineraries">
        <div className="copy itinerary-collection-intro">
          <h2 id="available-itineraries">Choose your itinerary</h2>
          <p>{collection.choosing}</p>
          <p>For more planning detail, read{" "}
            <Link className="inline-guide-link" href={collection.guide.href} prefetch={false}>{collection.guide.label}</Link>.
          </p>
        </div>
        {trips.length > 0 ? (
          <div className="trip-grid itinerary-collection-grid">
            {trips.map(({ trip, comparison }) => (
              <TripCard key={trip.slug} trip={trip} summary={comparison} catalog />
            ))}
          </div>
        ) : (
          <p>Browse our <Link className="inline-guide-link" href="/safaris">current safari itineraries</Link> for available trips.</p>
        )}
        <TravelGuideLinks
          label="Compare more itinerary collections"
          links={otherCollections.map(other => ({
            href: itineraryCollectionPath(other.slug),
            label: other.title,
          }))}
        />
      </section>
    </SiteMain>
  );
}
