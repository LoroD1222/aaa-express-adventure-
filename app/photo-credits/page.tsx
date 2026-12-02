import type { Metadata } from "next";
import { Hero, SiteMain } from "@/components/shell";
import credits from "@/lib/itinerary-photo-credits.json";
import { trips } from "@/lib/site";

export const metadata: Metadata = { title: "Itinerary photo credits" };

type Credit = {
  slug: string;
  role: "hero" | "day" | "overview" | "inclusions" | "gallery";
  day?: string;
  originalTitle: string;
  author: string;
  source: string;
  license: string;
  licenseUrl: string | null;
};

const labels = {
  hero: "Trip cover",
  day: "Itinerary day",
  overview: "Overview gallery",
  inclusions: "Inclusions",
  gallery: "Overview gallery",
};

const creditsByTrip = Map.groupBy(credits as Credit[], ({ slug }) => slug);

export default function PhotoCredits() {
  return (
    <SiteMain>
      <Hero node="93:938" title="Itinerary photo credits" description="Sources, photographers and licenses for the itinerary images." crumb="Photo credits" />
      <section className="section tone">
        <div className="wrap copy">
          <p>
            Photo titles link to the original work. The listed license also applies
            to our resized WebP copies. Trip covers may also appear on cards linking
            to the same trip.
          </p>
          {trips.map(({ slug, title }) => {
            const photos = creditsByTrip.get(slug);
            if (!photos) return null;
            return (
              <details id={slug} key={slug} open>
                <summary>{title}</summary>
                <ul>
                  {photos.map(({ role, day, originalTitle, author, source, license, licenseUrl }) => (
                    <li key={source}>
                      {day || labels[role]} · <a href={source}>{originalTitle}</a>
                      {author && " by " + author} · {licenseUrl ? <a href={licenseUrl}>{license}</a> : license}
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      </section>
    </SiteMain>
  );
}
