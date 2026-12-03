import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import "./itinerary.css";
import { Gallery } from "@/components/gallery";
import { Itinerary } from "@/components/itinerary";
import { ReviewList, TripCarousel } from "@/components/catalog";
import { Hero, SiteMain } from "@/components/shell";
import {
  Action,
  Eyebrow,
  Faq,
  Highlights,
  Photo,
  Promo,
} from "@/components/ui";
import { itineraryPhotography, tripItinerary } from "@/lib/itinerary";
import { BreadcrumbSchema, JsonLd, seo } from "@/lib/seo";
import {
  asset,
  galleryPhotos,
  origin,
  riverTrip,
  tripFaq,
  tripImage,
  tripPath,
  tripadvisor,
  tripadvisorLogo,
  trips,
  whatsapp,
} from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => trips.map((t) => ({ slug: t.slug }));
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const t = trips.find((x) => x.slug === slug);
  if (!t) return {};
  return seo(t.title, t.description, tripPath(t), tripImage(t), t.alt);
}
const inclusions = [
  [
    "Arrival & departure",
    ["Arrival and departure transfers", "Pre-safari briefing"],
  ],
  [
    "In the parks",
    [
      "Park and conservation area entry",
      "Professional driver guide",
      "4×4 safari vehicle",
      "Accommodation per package",
      "Meals as per itinerary",
      "Drinking water during game drives",
    ],
  ],
  [
    "On-trip support",
    ["Coordination with your guide", "Support with itinerary logistics"],
  ],
];
const labels = [
  "Ngorongoro Crater at dawn",
  "Wildlife on the northern circuit",
  "Safari landscape",
  "Tanzania wildlife",
  "A view of the Serengeti",
];

const riverStartingPrice = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
}).format(1732);

function RiverTripPrice({ inHero = false }: { inHero?: boolean }) {
  return (
    <div className={"river-price" + (inHero ? " river-price-hero" : "")}>
      <small>From</small>
      <div><strong>{riverStartingPrice}</strong> <span>/ person</span></div>
    </div>
  );
}

export default async function TripPage({ params }: Props) {
  const { slug } = await params;
  const t = trips.find((x) => x.slug === slug);
  if (!t) notFound();
  const detail = t.slug === riverTrip.slug;
  const photography = itineraryPhotography[t.slug];
  const overview = photography?.overview;
  const inclusionPhoto = photography?.inclusions;
  const href = "/inquiry?trip=" + t.slug;
  const related = detail
    ? [trips[0], trips[6], trips[3], trips[4], trips[2]]
    : [
        ...trips.filter((x) => x.slug !== slug && x.type === t.type),
        riverTrip,
        trips[0],
        trips[8],
        trips[3],
        trips[4],
        trips[6],
      ]
        .filter(
          (x, i, a) =>
            x.slug !== slug && a.findIndex((v) => v.slug === x.slug) === i,
        )
        .slice(0, 5);
  return (
    <SiteMain>
      <BreadcrumbSchema
        items={[
          ["Safaris", "/safaris"],
          [t.title, tripPath(t)],
        ]}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: t.title,
          description: t.description,
          url: origin + tripPath(t),
          touristType: t.type,
          provider: { "@id": origin + "/#agency" },
          image: origin + tripImage(t),
        }}
      />
      <Hero
        node="75:311"
        image={detail ? asset("75:311", "imgHeroImage") : tripImage(t)}
        imageAlt={detail ? "Wildebeest grazing on the Serengeti plains" : t.alt}
        title={t.title}
        description={t.description}
        crumb={t.title}
        parent={["Safaris", "/safaris"]}
        size="trip-hero"
        badge={detail && (
          <Link className="river-trip-review-badge" href={tripadvisor}>
            <Image src={tripadvisorLogo} alt="" width={24} height={24} />
            Traveller reviews on Tripadvisor · TATO member
          </Link>
        )}
        pretitle={
          <div className="actions trip-hero-facts">
            <span className="pill">{t.type}</span>
            <span className="pill">
              {t.days} {t.days === 1 ? "day" : "days"}
            </span>
            {detail && <span className="pill">Private safari</span>}
          </div>
        }
      >
        <div className="actions">
          <Action href={href}>Start planning</Action>
          {detail && <RiverTripPrice inHero />}
        </div>
      </Hero>
      <div className={detail ? "trip-tabs river-trip-tabs" : "trip-tabs"} data-section="trip-navigation">
        <div className="wrap">
          <nav aria-label="Trip sections">
            {[
              ...(detail ? [["General", "main"]] : []),
              ["Overview", "overview"],
              ["Itinerary", "itinerary"],
              ["Inclusions", "inclusions"],
              ...(detail ? [["Exclusions", "exclusions"]] : []),
              ["Reviews", "reviews"],
              ["FAQs", "faq"],
            ].map(([label, id]) => (
              <a href={"#" + id} key={id}>
                {label}
              </a>
            ))}
          </nav>
          <div className="trip-tab-quote">
            {detail && <RiverTripPrice />}
            <Action href={href}>{detail ? "Start planning" : "Get a free quote"}</Action>
          </div>
        </div>
      </div>
      <section
        className={detail ? "section river-overview" : "section"}
        id="overview"
        data-section="overview"
      >
        <div className="wrap split">
          <div className="copy">
            <Eyebrow>{detail ? "Overview" : "Trip overview"}</Eyebrow>
            <h2>{detail ? t.title : "Explore " + t.activity.toLowerCase()}</h2>
            <p>{t.description}</p>
            <p>
              {detail
                ? "From the baobab country of Tarangire to the riverbanks of the northern Serengeti, your guide will adapt each game drive to the season and local wildlife."
                : "Tell us your dates and group size, and we’ll confirm transport, activities and accommodation before you book."}
            </p>
            <Action href={href} variant="secondary">
              Ask about this itinerary
            </Action>
          </div>
          <Gallery
            images={overview?.map(({ src }) => src) ?? (detail ? galleryPhotos : [tripImage(t)])}
            labels={overview?.map(({ alt }) => alt) ?? (detail ? labels : [t.alt])}
          />
        </div>
      </section>
      <Highlights
        title="Trip highlights"
        items={
          detail
            ? [
                "Mara River crossings",
                "Northern Serengeti",
                "Tarangire baobabs",
                "Ngorongoro game drive",
                "Local driver guide",
              ]
            : [t.activity, t.stay, t.type, t.days + " days"]
        }
      />
      <Itinerary
        title={t.title}
        quoteHref={href}
        whatsappHref={whatsapp("Hello AAA Express Adventure, please tell me more about " + t.title + ".")}
        plan={tripItinerary(t)}
      />
      <section id="inclusions" className="section" data-section="inclusions">
        <div className="wrap split inclusions-layout">
          <div className="copy">
            <Eyebrow>Included when confirmed</Eyebrow>
            <h2>
              What’s included in your{" "}
              {t.type === "Kilimanjaro" || t.type === "Trekking"
                ? "trek"
                : "trip"}
            </h2>
            <p>Ask your planner to confirm each item in your written quote.</p>
            <div className="photo-box">
              <Photo
                src={inclusionPhoto?.src ?? (detail ? asset("82:496", "imgPhoto") : tripImage(t))}
                alt={
                  inclusionPhoto?.alt ?? (detail
                    ? "AAA Express Adventure guests and guides on safari"
                    : t.alt)
                }
              />
            </div>
          </div>
          <div className="inclusion-groups">
            {(detail
              ? inclusions
              : [
                  [
                    "Before you go",
                    [
                      "Pickup and transfer arrangements",
                      "Trip briefing and daily plan",
                    ],
                  ],
                  [
                    "On your trip",
                    [
                      "Guiding and planned activities",
                      "Park or site entry where applicable",
                      "Accommodation, meals and water per quote",
                    ],
                  ],
                  [
                    "During your journey",
                    [
                      "Support with daily logistics",
                      "Assistance with itinerary changes",
                    ],
                  ],
                ]
            ).map(([title, items], i) => (
              <div key={String(title)}>
                <h3>
                  <span className="step-number">{i + 1}</span>
                  {title}
                </h3>
                <ul>
                  {(items as string[]).map((item) => (
                    <li key={item}>✓ {item}</li>
                  ))}
                </ul>
              </div>
            ))}
            {detail && (
              <div id="exclusions" className="trip-exclusions">
                <h3>Exclusions</h3>
                <p>Flights, transfers and park fees are covered only when listed in your written quote.</p>
              </div>
            )}
          </div>
        </div>
      </section>
      <Promo
        node="77:484"
        title={detail ? "Your Serengeti story" : "Your Tanzania story"}
        emphasis="starts here."
        href={href}
      />
      <div id="reviews">
        <ReviewList limit={4} node="78:335" />
      </div>
      <TripCarousel
        items={related}
        title="You might also like"
        eyebrow="Related trips"
        footer={false}
      />
      <Faq items={tripFaq} />
      {photography && (
        <p className="wrap itinerary-photo-credit-link">
          <Link href={"/photo-credits#" + t.slug}>Photo credits</Link>
        </p>
      )}
    </SiteMain>
  );
}
