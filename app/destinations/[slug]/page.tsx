import { notFound } from "next/navigation";
import Link from "next/link";
import { DestinationTile } from "@/components/catalog";
import { Hero, SiteMain } from "@/components/shell";
import {
  Action,
  Eyebrow,
  Faq,
  Highlights,
  Icon,
  Photo,
  Promo,
  TripCard,
} from "@/components/ui";
import { BreadcrumbSchema, JsonLd, seo } from "@/lib/seo";
import {
  asset,
  destinationImage,
  destinations,
  origin,
  parkFaq,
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
const seasons = [
  [
    "Dec – Mar",
    "Calving in the south",
    "The herds gather on the short-grass plains around Ndutu.",
  ],
  [
    "Apr – Jun",
    "The trek west",
    "The herds usually move through the central and western corridor as the long rains end.",
  ],
  [
    "Jul – Oct",
    "River crossings in the north",
    "Look for herds gathering near the Mara River in the northern Serengeti.",
  ],
  [
    "Nov",
    "Heading south again",
    "The short rains often draw the herds back towards the southern plains.",
  ],
];
const serengetiFacts = [
  { label: "Best time", value: "Jun – Oct (dry season)", icon: "imgGroup1" },
  { label: "Size", value: "About 14,750 km²", icon: "imgGroup" },
  {
    label: "From Arusha",
    value: "Around 7h by road or 1h by air",
    icon: "imgGroup2",
  },
  { label: "Famous for", value: "The Great Migration", icon: "imgIconPaw" },
];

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
  const related = serengeti
    ? [trips[0], trips[3], trips[4]]
    : trips.filter((t) => t.parks.includes(slug)).slice(0, 3);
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
        emphasis={serengeti ? "National Park." : undefined}
        description={d.description}
        crumb={d.short}
        parent={["Destinations", "/destinations"]}
        size="destination-hero"
        eyebrow={d.circuit + " · Tanzania"}
      >
        <div className="actions">
          <Action href={href}>Plan a trip</Action>
          <Action href="#trips-here" variant="secondary">
            View trips
          </Action>
        </div>
      </Hero>
      <section
        className={serengeti ? "serengeti-facts" : "wrap destination-facts cards-four"}
        aria-label="Destination facts"
        data-section="destination-facts"
      >
        {serengeti ? (
          <div className="wrap serengeti-fact-panel cards-four">
            {serengetiFacts.map(({ label, value, icon }) => (
              <div className="serengeti-fact" key={label}>
                <span className="serengeti-fact-icon">
                  <Icon node="91:957" name={icon} size={19} />
                </span>
                <div>
                  <small>{label}</small>
                  <strong>{value}</strong>
                </div>
              </div>
            ))}
          </div>
        ) : (
          [["Region", d.circuit], ...d.tags.map((t) => ["Explore", t])].map(
            ([label, value]) => (
              <div className="fact-card" key={value}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ),
          )
        )}
      </section>
      <section
        className={serengeti ? "section serengeti-overview" : "section"}
        data-section="overview"
      >
        <div className="wrap split">
          <div className="copy">
            <Eyebrow>{serengeti ? "About the Serengeti" : d.circuit}</Eyebrow>
            <h2>
              {serengeti
                ? "Where the plains never seem to end"
                : "Explore " + d.short}
            </h2>
            <p>{d.detail}</p>
            {serengeti && (
              <p>
                Wildebeest and zebras follow the rains through the ecosystem.
                Even between migration seasons, lions, leopards, cheetahs and
                elephants can be found throughout the park.
              </p>
            )}
            <Action href={href} variant="secondary">
              Ask our Arusha team
            </Action>
          </div>
          <div
            className={
              serengeti ? "about-photos destination-photos" : "photo-box"
            }
          >
            {serengeti ? (
              <>
                <div className="photo-box">
                  <Photo
                    src={asset("97:1283", "imgMainPhoto")}
                    alt="Lion resting beneath a tree in the Serengeti"
                    sizes="(max-width: 660px) 60vw, 460px"
                  />
                </div>
                <div className="photo-box">
                  <Photo
                    src={asset("97:1283", "imgSmallPhoto")}
                    alt="Zebras grazing in the Serengeti"
                    sizes="(max-width: 660px) 36vw, 255px"
                  />
                </div>
                <div className="serengeti-migration-note">
                  <Icon node="91:957" name="imgIconPaw" size={22} />
                  <span>Home of the Great Migration</span>
                </div>
              </>
            ) : (
              <Photo src={destinationImage(d)} alt={d.name} />
            )}
          </div>
        </div>
      </section>
      {serengeti && (
        <>
          <Highlights
            title="Park highlights"
            items={[
              "Great Migration herds",
              "Big cats on the kopjes",
              "Mara River crossings",
              "Ngorongoro game drives",
              "Central Serengeti",
            ]}
          />
          <section
            className="section tone serengeti-season"
            id="migration"
            data-section="migration"
          >
            <div className="wrap">
              <div className="section-heading">
                <Eyebrow>Migration by season</Eyebrow>
                <h2>When to see the herds</h2>
                <p className="serengeti-season-note">
                  Herd movements depend on rain and grazing conditions. The
                  dates below are a guide for planning.
                </p>
              </div>
              <div className="cards-four">
                {seasons.map(([date, title, text], i) => (
                  <article className="season-tile" key={date}>
                    <div className="photo-box">
                      <Photo
                        src={asset("97:1347", "imgFrame" + (i || ""))}
                        alt="Seasonal landscape in the Serengeti"
                      />
                      <span className="pill">{date}</span>
                    </div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
          <section className="section wildlife-section" data-section="wildlife">
            <div className="wrap">
              <div className="section-heading">
                <Eyebrow>Wildlife to spot</Eyebrow>
                <h2>Who you’ll meet</h2>
              </div>
              <div className="animals">
                {[
                  "Lions",
                  "Elephants",
                  "Giraffes",
                  "Wildebeest",
                  "Hippos",
                  "Zebras",
                ].map((name) => (
                  <figure className="animal" key={name}>
                    <Photo
                      src={asset("97:1385", "imgAnimal" + name)}
                      alt={name + " in Tanzania"}
                      sizes="(max-width: 660px) 45vw, 210px"
                    />
                    <figcaption>{name}</figcaption>
                  </figure>
                ))}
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
                {serengeti ? "Trips that visit Serengeti" : "Plan your trip"}
              </Eyebrow>
              <h2>Explore it with us</h2>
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
          {serengeti && (
            <p className="related-feature">
              <Link href={"/safaris/" + riverTrip.slug}>
                Explore the 6-day Mara River crossing safari →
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
      <Faq
        items={serengeti ? parkFaq : planningFaq}
        title={serengeti ? "Serengeti questions" : "Trip planning questions"}
      />
      <Promo
        node="97:1585"
        title={serengeti ? "Your Serengeti story" : "Your Tanzania story"}
        emphasis="starts here."
        href={href}
      />
    </SiteMain>
  );
}
