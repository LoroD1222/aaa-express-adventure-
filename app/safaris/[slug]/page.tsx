import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import "./itinerary.css";
import "./safari-detail.css";
import { Gallery } from "@/components/gallery";
import { Itinerary } from "@/components/itinerary";
import { ReviewList, TripCarousel } from "@/components/catalog";
import { SafariFaq, SafariReviews, SafariSectionLinks } from "@/components/safari-detail";
import { TravelGuideLinks } from "@/components/travel-guide-links";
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
import { itineraryCollectionPath, itineraryCollections } from "@/lib/itinerary-collections";
import { itineraryGuideLinks } from "@/lib/itinerary-guide-links";
import { uniqueItineraryLinks } from "@/lib/itinerary-links";
import { getTripContent, sanityItinerary } from "@/lib/trip-content";
import { riverExclusions, riverGalleryLabels, riverHighlights, riverInclusions, riverOverview, riverPrice, standardInclusions, standardOverview, tripReadingNotes } from "@/lib/trip-page-defaults";
import { BreadcrumbSchema, JsonLd, seo } from "@/lib/seo";
import {
  asset,
  destinations,
  featured,
  galleryPhotos,
  origin,
  riverTrip,
  tripFaq,
  tripImage,
  tripPath,
  tripadvisor,
  tripadvisorLogo,
  tripadvisorReviewCount,
  trips,
  whatsapp,
} from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
const faqCategories = ["Inclusions", "Booking", "Wildlife", "Accommodation", "Trip extensions"];
const defaultFaqCategories = new Map(tripFaq.map(([question], i) => [question, faqCategories[i]]));
const inclusionIcons = new Map([
  [standardInclusions[0][1][0], "included-transfer"],
  [standardInclusions[0][1][1], "included-briefing"],
  [standardInclusions[1][1][0], "included-guide"],
  [standardInclusions[1][1][1], "included-entry"],
  [standardInclusions[1][1][2], "included-stay"],
  ...standardInclusions[2][1].map((item): [string, string] => [item, "included-support"]),
]);
export const generateStaticParams = () => trips.map((t) => ({ slug: t.slug }));
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { bySlug, records } = await getTripContent(slug);
  const t = bySlug.get(slug);
  if (!t) return {};
  return seo(t.title, t.description, tripPath(t), tripImage(t), t.alt, records.get(slug));
}
function TripPrice({ price, inHero = false }: {
  price?: { amount: number; currency: string } | null;
  inHero?: boolean;
}) {
  const startingPrice = price && new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: price.currency,
    minimumFractionDigits: Number.isInteger(price.amount) ? 0 : 2,
  }).format(price.amount);
  return (
    <div className={"river-price" + (inHero ? " river-price-hero" : "")}>
      <small>{price ? "From" : "Pricing"}</small>
      <div>
        <strong>{startingPrice ?? "On request"}</strong>
        {price && <> <span>/ person</span></>}
      </div>
      {!price && !inHero && <small>Free quote</small>}
    </div>
  );
}

export default async function TripPage({ params }: Props) {
  const { slug } = await params;
  const { bySlug, details, trips: publicTrips } = await getTripContent(slug);
  const t = bySlug.get(slug);
  if (!t) notFound();
  const detail = t.slug === riverTrip.slug;
  const safariLayout = slug === "tarangire-serengeti-ngorongoro";
  const privateSafari = safariLayout && featured.some((trip) => trip.slug === slug && trip.budget === "Private group");
  const content = details.get(slug);
  const photography = itineraryPhotography[slug];
  const overview = content?.gallery.length ? content.gallery : photography?.overview;
  const gallery = safariLayout && overview?.length === 1
    ? [overview[0], ...(photography?.days ?? []).filter((photo) => photo !== null).filter((photo) => photo.src !== overview[0].src)]
    : overview;
  const inclusionPhoto = photography?.inclusions;
  const href = "/inquiry?trip=" + t.slug;
  const price = content ? content.price : detail ? riverPrice : undefined;
  const exclusions = content ? content.exclusions : detail ? riverExclusions : undefined;
  const referenceHero = detail || safariLayout;
  const heroImage = content?.hero?.src ?? (referenceHero ? asset("75:311", "imgHeroImage") : tripImage(t));
  const heroAlt = content?.hero?.alt ?? (referenceHero ? "Wildebeest grazing on green grassland" : t.alt);
  const sections: [string, string][] = [
    ...(detail || safariLayout ? [["General", "main"] as [string, string]] : []),
    ["Overview", "overview"],
    ["Itinerary", "itinerary"],
    ["Inclusions", "inclusions"],
    ...(exclusions ? [["Exclusions", "exclusions"] as [string, string]] : []),
    ["Reviews", "reviews"],
    ["FAQs", "faq"],
  ];
  const inclusions = content?.inclusions.length
    ? content.inclusions.map(({ title, items }): [string, string[]] => [title, items])
    : detail ? riverInclusions : standardInclusions;
  const faqs = content?.faqs.length ? content.faqs.map(({ question, answer }) => [question, answer]) : tripFaq;
  const plannedSlugs = detail ? [0, 6, 3, 4, 2] : [11, 0, 8, 3, 4, 6];
  const relatedSlugs = [
    ...(content?.relatedTripSlugs ?? []),
    ...(!detail ? publicTrips.filter((trip) => trip.type === t.type).map((trip) => trip.slug) : []),
    ...plannedSlugs.map((index) => trips[index].slug),
  ];
  const related = [...new Set(relatedSlugs)]
    .flatMap((relatedSlug) => relatedSlug === slug ? [] : bySlug.get(relatedSlug) ?? [])
    .slice(0, 5);
  const destinationLinks = destinations.filter(destination => t.parks.includes(destination.slug));
  const collection = itineraryCollections.find(group => group.trips.some(trip => trip.slug === slug));
  const plan = content ? sanityItinerary(content) : tripItinerary(t);
  const readingNote = Object.hasOwn(tripReadingNotes, slug) ? tripReadingNotes[slug] : undefined;
  const noteTarget = readingNote?.link.href.match(/^\/safaris\/(.+)$/)?.[1];
  return (
    <SiteMain className={safariLayout ? "safari-detail" : undefined}>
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
          image: new URL(tripImage(t), origin).href,
        }}
      />
      <Hero
        node="75:311"
        image={heroImage}
        imageAlt={heroAlt}
        title={t.title}
        description={t.description}
        crumb={t.title}
        parent={["Safaris", "/safaris"]}
        size="trip-hero"
        badge={(detail || safariLayout) && (
          <Link className="river-trip-review-badge" href={tripadvisor}>
            <Image src={tripadvisorLogo} alt="" width={24} height={24} />
            {safariLayout ? `${tripadvisorReviewCount} reviews on Tripadvisor` : "Traveller reviews on Tripadvisor"} · TATO member
          </Link>
        )}
        pretitle={
          <div className="actions trip-hero-facts">
            <span className="pill">
              {safariLayout && <Image src={asset("75:311", "circuit-pin", "svg")} alt="" width={9} height={12} unoptimized />}
              {t.type}
            </span>
            <span className="pill">
              {safariLayout && <Image src={asset("75:311", "duration-clock", "svg")} alt="" width={12} height={12} unoptimized />}
              {t.days} {t.days === 1 ? "day" : "days"}
            </span>
            {(detail || privateSafari) && (
              <span className="pill">
                {safariLayout && <Image src={asset("75:311", "private-group", "svg")} alt="" width={13} height={11} unoptimized />}
                Private safari
              </span>
            )}
          </div>
        }
      >
        <div className="actions">
          <Action href={href}>Start planning</Action>
          {(price || safariLayout) && <TripPrice price={price} inHero />}
        </div>
      </Hero>
      <div className={detail || safariLayout ? "trip-tabs river-trip-tabs" : "trip-tabs"} data-section="trip-navigation">
        <div className="wrap">
          {safariLayout ? <SafariSectionLinks links={sections} /> : (
            <nav aria-label="Trip sections">
              {sections.map(([label, id]) => <a href={"#" + id} key={id}>{label}</a>)}
            </nav>
          )}
          <div className="trip-tab-quote">
            {(price || safariLayout) && <TripPrice price={price} />}
            <Action href={href}>{detail || safariLayout ? "Start planning" : "Get a free quote"}</Action>
          </div>
        </div>
      </div>
      <section
        className={detail || safariLayout ? "section river-overview" : "section"}
        id="overview"
        data-section="overview"
      >
        <div className="wrap split">
          <div className="copy">
            <Eyebrow>{detail || safariLayout ? "Overview" : "Trip overview"}</Eyebrow>
            <h2>{content?.overviewTitle ?? (detail || safariLayout ? t.title : "Explore " + t.activity.toLowerCase())}</h2>
            <p>{t.description}</p>
            {(content ? content.overview : [detail ? riverOverview : standardOverview])
              .map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            {collection && (
              <p>Compare this trip with other{" "}
                <Link className="inline-guide-link" href={itineraryCollectionPath(collection.slug)} prefetch={false}>
                  {collection.title.toLowerCase()}
                </Link>.
              </p>
            )}
            <TravelGuideLinks
              label="Destination guides"
              links={destinationLinks.map(destination => ({
                href: "/destinations/" + destination.slug,
                label: destination.short,
              }))}
            />
            <Action href={href} variant="secondary">
              Ask about this itinerary
            </Action>
          </div>
          <Gallery
            images={gallery?.map(({ src }) => src) ?? (detail ? galleryPhotos : [tripImage(t)])}
            labels={gallery?.map(({ alt }) => alt) ?? (detail ? riverGalleryLabels : [t.alt])}
            showBrowseHint={safariLayout}
          />
        </div>
      </section>
      <Highlights
        title={safariLayout ? <><em>Trip</em>{" "}highlights</> : "Trip highlights"}
        icons={safariLayout ? [
          <Image src={asset("91:957", "imgIconPaw", "svg")} alt="" width={25} height={25} unoptimized />,
          <Image src={asset("82:496", "included-stay", "svg")} alt="" width={17} height={12} unoptimized />,
          <Image src={asset("75:311", "circuit-pin", "svg")} alt="" width={11} height={13} unoptimized />,
          <Image src={asset("91:957", "imgGroup1", "svg")} alt="" width={23} height={23} unoptimized />,
        ] : undefined}
        items={content?.highlights.length ? content.highlights : detail
          ? riverHighlights
          : [t.activity, t.stay, t.type, t.days + " days"]}
      />
      <Itinerary
        title={t.title}
        quoteHref={href}
        whatsappHref={whatsapp("Hello AAA Express Adventure, please tell me more about " + t.title + ".")}
        plan={plan}
        readingNote={noteTarget && !bySlug.has(noteTarget) ? undefined : readingNote}
        guideLinks={itineraryGuideLinks(plan, content?.days.map(day => day.relatedPages), tripPath(t))}
        relatedPages={uniqueItineraryLinks(content?.relatedPages ?? [], tripPath(t))}
      />
      <section id="inclusions" className="section" data-section="inclusions">
        <div className="wrap split inclusions-layout">
          <div className="copy">
            <Eyebrow>{safariLayout ? "Your safari, taken care of" : "Included when confirmed"}</Eyebrow>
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
              {safariLayout && (
                <div className="inclusions-photo-note">
                  <span>
                    <Image src={asset("82:496", "included-check", "svg")} alt="" width={14} height={10} unoptimized />
                  </span>
                  <div>{inclusions.reduce((total, [, items]) => total + items.length, 0)} essentials <small>See your written quote for details</small></div>
                </div>
              )}
            </div>
          </div>
          <div className="inclusion-groups">
            {inclusions.map(([title, items], i) => (
              <div key={title}>
                <h3>
                  <span className="step-number">{safariLayout ? String(i + 1).padStart(2, "0") : i + 1}</span>
                  {title}
                </h3>
                <ul>
                  {items.map((item) => (
                    <li key={item}>
                      {safariLayout ? (
                        <span className="inclusion-icon" aria-hidden="true">
                          <Image src={asset("82:496", inclusionIcons.get(item) ?? "included-entry", "svg")} alt="" width={18} height={18} unoptimized />
                        </span>
                      ) : "✓ "}
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {exclusions && (
              <div id="exclusions" className="trip-exclusions">
                <h3>Exclusions</h3>
                <p>{exclusions}</p>
              </div>
            )}
          </div>
        </div>
      </section>
      <Promo
        node="77:484"
        title={detail || safariLayout ? "Your Serengeti story" : "Your Tanzania story"}
        text={safariLayout
          ? "Look for elephants in Tarangire, track big cats across the Serengeti plains and explore the grasslands of Ngorongoro Crater."
          : undefined}
        emphasis="starts here."
        href={href}
        layout={safariLayout ? "planning" : undefined}
      />
      {safariLayout ? <SafariReviews /> : <div id="reviews"><ReviewList limit={4} node="78:335" /></div>}
      <TripCarousel
        items={related}
        title="You might also like"
        eyebrow="Related trips"
        footer={false}
      />
      {safariLayout ? (
        <SafariFaq href={href} items={faqs.map(([question, answer]) => ({ question, answer, category: defaultFaqCategories.get(question) }))} />
      ) : <Faq items={faqs} />}
    </SiteMain>
  );
}
