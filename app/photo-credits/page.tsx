import { Hero, SiteMain } from "@/components/shell";
import credits from "@/lib/itinerary-photo-credits.json";
import { seo } from "@/lib/seo";
import { destinations } from "@/lib/site";
import { getTripContent } from "@/lib/trip-content";

export const metadata = seo(
  "Photo and video credits",
  "Photographers, video creators and licence details for AAA Express Adventure’s Tanzania trip and destination images.",
  "/photo-credits",
);

type Credit = {
  slug: string;
  role: "hero" | "card" | "day" | "overview" | "inclusions" | "gallery";
  day?: string;
  originalTitle: string;
  author: string;
  source?: string | null;
  license: string;
  licenseUrl?: string | null;
};

const labels = {
  hero: "Trip cover",
  card: "Trip card",
  day: "Itinerary day",
  overview: "Overview gallery",
  inclusions: "Inclusions",
  gallery: "Overview gallery",
};

const creditsByTrip = Map.groupBy(credits as Credit[], ({ slug }) => slug);

export default async function PhotoCredits() {
  const { details, trips } = await getTripContent(true);
  return (
    <SiteMain>
      <Hero node="93:938" title="Photo and video credits" description="Sources and licenses for the homepage video and trip photography." crumb="Photo and video credits" />
      <section className="section tone">
        <div className="wrap copy">
          <section id="homepage-video" className="copy" aria-labelledby="homepage-video-heading">
            <h2 id="homepage-video-heading">Homepage video</h2>
            <ul>
              <li>
                Wildebeest migration in Serengeti by Sunday Safaris Ltd.{" "}
                <a aria-label="Wildebeest source clip" href="https://www.pexels.com/video/wildbeest-migration-in-serengeti-18435830/">Source clip</a>
                {" · "}
                <a href="https://www.pexels.com/license/">Pexels License</a>
              </li>
              <li>
                Lion cubs (Panthera leo) by Bettina May. The clip was trimmed, muted, resized, and crossfaded.{" "}
                <a aria-label="Lion cubs source clip" href="https://commons.wikimedia.org/wiki/File:Lion_cubs_(Panthera_leo).webm">Source clip</a>
                {" · "}
                <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>
              </li>
              <li>
                Serengeti Lion Family in Natural Habitat by Joolsmagools, as seen on mobile.{" "}
                <a aria-label="Serengeti lion family source clip" href="https://www.pexels.com/video/serengeti-lion-family-in-natural-habitat-37205098/">Source clip</a>
                {" · "}
                <a href="https://www.pexels.com/license/">Pexels License</a>
              </li>
              <li>
                Mount Kilimanjaro from Amboseli by BlackBoxGuild, as seen in the licensed homepage video.{" "}
                <a aria-label="Mount Kilimanjaro source clip" href="https://elements.envato.com/mount-kilimanjaro-scenery-and-landscape-on-ambosel-VPCKBZL">Source clip</a>
                {" · "}
                <a href="https://elements.envato.com/license-terms">Envato Commercial License</a>
              </li>
            </ul>
          </section>
          <h2>Kilimanjaro hero photo</h2>
          <p>
            <a href="https://app.envato.com/search/photos/7c751651-6ae4-4ef0-8e45-b1d01f7b21ad?itemType=photos&amp;term=kilimanjaro">the road to Kilimanjaro</a> by moroka.{" "}
            <a href="https://elements.envato.com/license-terms">Envato Commercial License</a>
          </p>
          <h2>Destination guide photography</h2>
          {destinations.map(({ slug, short }) => {
            const photos = creditsByTrip.get(slug);
            if (!photos?.length) return null;
            return (
              <details key={slug}>
                <summary>{short}</summary>
                <ul>
                  {photos.map(({ originalTitle, author, source, license, licenseUrl }) => (
                    <li key={source ?? originalTitle}>
                      {source ? <a href={source}>{originalTitle}</a> : originalTitle}
                      {author && " by " + author}
                      {license && <> · {licenseUrl ? <a href={licenseUrl}>{license}</a> : license}</>}
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
          <h2>Itinerary photography</h2>
          <p>
            Photo titles link to the original work. The listed license also applies
            to our WebP copies, which are resized and may be cropped to fit. Trip covers
            may also appear on cards linking to the same trip.
          </p>
          {trips.map(({ slug, title }) => {
            const record = details.get(slug);
            const photos = [...(creditsByTrip.get(slug) ?? [])];
            if (record) {
              const images = [
                { image: record.cover, role: "hero" },
                { image: record.hero, role: "hero" },
                ...record.gallery.map((image) => ({ image, role: "gallery" as const })),
                ...record.days.map((day) => ({ image: day.image, role: "day" as const, day: day.label })),
                ...record.days.flatMap((day) => [
                  ...day.stayPhotos,
                  ...day.accommodations.flatMap(({ photos }) => photos),
                ].map((image) => ({ image, role: "day" as const, day: day.label }))),
              ] as const;
              for (const item of images) {
                const { image, role } = item;
                if (!image || !(image.credit || image.sourceUrl || image.license)) continue;
                photos.push({
                  slug, role, day: "day" in item ? item.day : undefined,
                  originalTitle: image.caption ?? image.alt, author: image.credit ?? "",
                  source: image.sourceUrl, license: image.license ?? "", licenseUrl: image.licenseUrl,
                });
              }
            }
            if (!photos.length) return null;
            return (
              <details id={slug} key={slug} open>
                <summary>{title}</summary>
                <ul>
                  {photos.map(({ role, day, originalTitle, author, source, license, licenseUrl }, index) => (
                    <li key={index}>
                      {day || labels[role]} · {source ? <a href={source}>{originalTitle}</a> : originalTitle}
                      {author && " by " + author}
                      {license && <> · {licenseUrl ? <a href={licenseUrl}>{license}</a> : license}</>}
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
