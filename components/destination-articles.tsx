import Link from "next/link";
import { Arrow, Photo } from "@/components/ui";
import { EditorialBody } from "@/components/editorial-body";
import { TravelGuidePill } from "@/components/travel-guide-links";
import { destinationGuidePath, type DestinationEditorial } from "@/lib/destination-editorial-model";

export function DestinationGuideCards({ guides, heading }: { guides: DestinationEditorial[]; heading: string }) {
  if (!guides.length) return null;
  return (
    <section className="section wrap destination-article-cards" id="destination-guides" aria-labelledby="destination-guides-heading">
      <h2 id="destination-guides-heading">{heading}</h2>
      <div>
        {guides.map(guide => (
          <Link className="destination-article-card" key={guide._id} href={destinationGuidePath(guide.destination, guide.slug)}>
            {guide.cover && (
              <div className="destination-article-card-photo">
                <Photo src={guide.cover.bundledPath} alt="" sizes="(max-width: 660px) 92vw, (max-width: 1050px) 44vw, 420px" />
              </div>
            )}
            <div className="destination-article-card-copy">
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
              <span>Read guide <Arrow diagonal /></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function ContinueYourRoute({ nearby }: Pick<DestinationEditorial, "nearby">) {
  if (!nearby?.length) return null;
  return (
    <nav className="destination-route-links" aria-label="Continue your route">
      <h2>Continue your route</h2>
      <ul>
        {nearby.map(link => <li key={link.href}><TravelGuidePill {...link} /></li>)}
      </ul>
    </nav>
  );
}

export function DestinationHubArticle({ guide }: { guide: DestinationEditorial }) {
  return (
    <section className="section wrap destination-hub-article" aria-labelledby="destination-article-heading">
      <div className="journal-columns">
        <div className="journal-body">
          <h2 id="destination-article-heading">{guide.title}</h2>
          <EditorialBody body={guide.body} />
        </div>
        <ContinueYourRoute nearby={guide.nearby} />
      </div>
    </section>
  );
}
