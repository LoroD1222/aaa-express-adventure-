import Link from "next/link";
import { Hero, SiteMain } from "@/components/shell";
import { Arrow, Photo } from "@/components/ui";
import { itineraryCollectionPath, itineraryCollections, itineraryCollectionsPath } from "@/lib/itinerary-collections";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import "./itineraries.css";

const image = "/blog/game-drive.webp";
const imageAlt = "Safari vehicle on a grassland track";
const description = "Compare Tanzania trip ideas by time and interests, from a day out or a flying safari to the northern parks, the Great Migration and a climb with a safari.";

export const metadata = seo("Tanzania Itineraries by Length and Travel Style", description, itineraryCollectionsPath, image, imageAlt);

export default function ItinerariesPage() {
  return (
    <SiteMain className="itinerary-collections">
      <BreadcrumbSchema items={[["Tanzania itineraries", itineraryCollectionsPath]]} />
      <Hero
        node="84:500"
        image={image}
        imageAlt={imageAlt}
        title="Find your Tanzania"
        emphasis="itinerary."
        description={description}
        crumb="Tanzania itineraries"
      />
      <section className="section wrap itinerary-collection-index" aria-labelledby="collection-heading">
        <h2 id="collection-heading">Compare itinerary collections</h2>
        <div className="itinerary-collection-cards">
          {itineraryCollections.map(collection => (
            <Link className="itinerary-collection-card" key={collection.slug} href={itineraryCollectionPath(collection.slug)} prefetch={false}>
              <div className="itinerary-collection-photo">
                <Photo src={collection.image.src} alt="" sizes="(max-width: 660px) 90vw, 45vw" />
              </div>
              <div className="itinerary-collection-copy">
                <span className="itinerary-collection-duration">{collection.duration}</span>
                <h3>{collection.title}</h3>
                <p>{collection.description}</p>
                <span className="itinerary-collection-action">Compare itineraries <Arrow diagonal /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </SiteMain>
  );
}
