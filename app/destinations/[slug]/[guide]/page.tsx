import Link from "next/link";
import { notFound } from "next/navigation";
import { ContinueYourRoute, DestinationGuideCards } from "@/components/destination-articles";
import { DestinationArticleSchema } from "@/components/destination-article-schema";
import { EditorialBody } from "@/components/editorial-body";
import { Navigation } from "@/components/navigation";
import { SiteMain } from "@/components/shell";
import { TravelGuidePill } from "@/components/travel-guide-links";
import { Action, Arrow, Photo, TripCard } from "@/components/ui";
import { getDestinationEditorial, guideStaticParams } from "@/lib/destination-editorial";
import { destinationGuidePath } from "@/lib/destination-editorial-model";
import { matchingGuidePackages } from "@/lib/destination-guide-packages";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { destinationImage, destinations, whatsapp } from "@/lib/site";
import { getTripContent } from "@/lib/trip-content";

type Props = { params: Promise<{ slug: string; guide: string }> };
export const generateStaticParams = guideStaticParams;

async function getPage({ params }: Props) {
  const { slug, guide } = await params;
  const destination = destinations.find(item => item.slug === slug);
  if (!destination) notFound();
  const content = await getDestinationEditorial(slug);
  const page = content.find(item => item.slug === guide);
  if (!page) notFound();
  const photo = {
    src: page.cover?.bundledPath ?? destinationImage(destination),
    alt: page.cover?.alt ?? destination.name,
  };

  return { content, destination, page, photo, path: destinationGuidePath(slug, guide) };
}

export async function generateMetadata(props: Props) {
  const { page, path, photo } = await getPage(props);
  const metadata = seo(page.title, page.description, path, photo.src, photo.alt, page);
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, type: "article" as const, modifiedTime: page.modifiedAt ?? undefined },
  };
}

export default async function DestinationArticle(props: Props) {
  const [{ content, destination, page, photo, path }, { trips }] = await Promise.all([
    getPage(props),
    getTripContent(),
  ]);
  const hubPath = destinationGuidePath(destination.slug);
  const packages = matchingGuidePackages(page, trips);
  const tarangireDayTrip = page.slug === "day-trip-from-arusha" && page.destination === "tarangire";
  const inquiry = "/inquiry?" + new URLSearchParams({
    parks: destination.name,
    ...(destination.slug === "kilimanjaro" && { type: "Kilimanjaro trek" }),
    ...(destination.slug === "zanzibar" && { type: "Beach holiday" }),
    ...(tarangireDayTrip && { type: "Day trip", days: "1" }),
  });
  let packageTitle = `Packages for ${destination.short}`;
  if (destination.slug === "zanzibar") packageTitle = "Safari packages from Zanzibar";
  if (page.slug === "great-migration-month-by-month") packageTitle = "Safaris for the Great Migration";
  if (tarangireDayTrip) packageTitle = packages.some(trip => trip.days === 1)
    ? "Tarangire day trip packages"
    : "Multi-day safaris that visit Tarangire";
  const darTransfer = (page.slug === "from-dar-es-salaam" || page.slug === "from-zanzibar-and-dar")
    && packages.every(trip => trip.parks.includes("zanzibar"));
  const siblings = content.filter(item => item.slug && item.slug !== page.slug);

  return (
    <SiteMain header={<div className="inquiry-header"><Navigation /></div>}>
      <BreadcrumbSchema items={[["Destinations", "/destinations"], [destination.name, hubPath], [page.title, path]]} />
      <DestinationArticleSchema page={page} path={path} image={photo.src} />
      <article className="wrap journal-article destination-article">
        <header>
          <nav className="destination-article-breadcrumb" aria-label="Breadcrumb">
            <Link href="/destinations">Destinations</Link><span aria-hidden="true">/</span>
            <Link href={hubPath}>{destination.name}</Link><span aria-hidden="true">/</span>
            <span aria-current="page">Guide</span>
          </nav>
          <h1>{page.title}</h1>
          <p className="destination-article-description">{page.description}</p>
        </header>
        <figure className="destination-article-cover">
          <Photo src={photo.src} alt={photo.alt} sizes="(max-width: 1440px) 90vw, 1280px" eager quality={85} />
        </figure>
        <div className="journal-columns">
          <div className="journal-body"><EditorialBody body={page.body} /></div>
          <aside className="destination-article-sidebar" aria-label="Plan your trip">
            <h2>Plan your trip</h2>
            {packages.length > 0 && <Link className="destination-package-jump" href="#trips-here">{packageTitle}</Link>}
            <TravelGuidePill href={hubPath + "#what-to-see"} label="What to see" />
            <Action href={inquiry}>Ask our Arusha team</Action>
            <Action href={whatsapp()} variant="secondary">WhatsApp us</Action>
            <Link className="destination-package-jump" href={hubPath}><Arrow back /> {destination.short} guide</Link>
          </aside>
        </div>
      </article>
      {packages.length > 0 && (
        <section className="section wrap destination-article-packages" id="trips-here" aria-labelledby="destination-package-heading">
          <h2 id="destination-package-heading">{packageTitle}</h2>
          {darTransfer && <p>The listed flights depart from Zanzibar. <Link href={inquiry}>Ask us about a trip from Dar es Salaam.</Link></p>}
          {page.slug === "boat-safari" && <p><Link href={inquiry}>Ask us to include a Rufiji River boat safari in your itinerary.</Link></p>}
          {tarangireDayTrip && !packages.some(trip => trip.days === 1) && (
            <p><Link href={inquiry}>Ask our team to arrange a private Tarangire day trip.</Link></p>
          )}
          <div className="trip-grid">{packages.map(trip => <TripCard key={trip.slug} trip={trip} />)}</div>
        </section>
      )}
      <DestinationGuideCards guides={siblings} heading={`More ${destination.short} guides`} />
      <div className="wrap destination-article-next"><ContinueYourRoute nearby={page.nearby} /></div>
    </SiteMain>
  );
}
