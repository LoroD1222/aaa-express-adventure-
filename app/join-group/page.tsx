import { groupPageDefaults } from "@/lib/editorial-model";
import { getEditorialPage } from "@/lib/editorial-pages";
import { connection } from "next/server";
import { GroupSchedule } from "@/components/group-schedule";
import { Navigation } from "@/components/navigation";
import { SiteMain } from "@/components/shell";
import { Action, Photo, TripCard } from "@/components/ui";
import { TravelGuideLinks } from "@/components/travel-guide-links";
import { todayInArusha } from "@/lib/booking-date";
import { getGroupDepartures, scheduleDepartures } from "@/lib/group-departures";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { asset, whatsapp } from "@/lib/site";
import { getTripContent } from "@/lib/trip-content";
import { travelGuides } from "@/lib/travel-guide-links";
import "./schedule.css";

export async function generateMetadata() {
  const settings = await getEditorialPage("aaaJoinGroupPage");
  const cover = settings?.cover ?? groupPageDefaults.cover;
  return seo(
    "Join a Group in Tanzania | Kilimanjaro Climbs & Safaris",
    "Explore Tanzania group departures with AAA Express Adventure. Compare Kilimanjaro routes, dates, prices and deposits, then ask our Arusha team about joining a group.",
    "/join-group", cover.src, cover.alt, settings,
  );
}

export default async function JoinGroupPage() {
  await connection();
  const [publishedDepartures, { bySlug }, settings] = await Promise.all([
    getGroupDepartures(), getTripContent(), getEditorialPage("aaaJoinGroupPage"),
  ]);
  const cover = settings?.cover ?? groupPageDefaults.cover;
  const emphasis = settings ? settings.emphasis : groupPageDefaults.emphasis;
  const intro = settings ? settings.intro : groupPageDefaults.intro;
  const packageSlugs = settings ? settings.packageSlugs ?? [] : groupPageDefaults.packageSlugs;
  const departures = scheduleDepartures(publishedDepartures);
  const packages = packageSlugs.flatMap((slug) => slug ? bySlug.get(slug) ?? [] : []);
  return (
    <SiteMain>
      <BreadcrumbSchema items={[["Join Group", "/join-group"]]} />
      <section className="group-hero" aria-labelledby="group-heading">
        <Photo src={cover.src} alt={cover.alt} sizes="100vw" eager quality={85} />
        <div className="group-hero-overlay" />
        <Navigation />
        <div className="wrap group-hero-content">
          <p className="group-kicker">Scheduled safaris &amp; treks</p>
          <h1 id="group-heading">{settings?.heading || groupPageDefaults.heading}{emphasis && <><br /><em>{emphasis}</em></>}</h1>
          {intro && <p className="group-intro">{intro}</p>}
          <div className="actions">
            <Action href="#group-departures">View group dates</Action>
            <Action href="/inquiry" variant="glass">Ask about a trip</Action>
          </div>
        </div>
      </section>
      <GroupSchedule departures={departures} today={todayInArusha()} />
      <div className="wrap">
        <TravelGuideLinks links={[travelGuides.climbingRoutes, travelGuides.climbingMonths, travelGuides.climbingSafety]} label="Choosing a Kilimanjaro departure" />
      </div>
      <section className="wrap group-advisor" aria-labelledby="group-advisor-heading">
        <div className="group-advisor-photo">
          <Photo src={asset("93:1025", "imgPhoto")} alt="AAA Express Adventure guides beside their safari vehicle" sizes="(max-width: 700px) 90vw, 280px" />
        </div>
        <div>
          <p className="group-kicker">Your local trip advisor</p>
          <h2 id="group-advisor-heading">Meet our Arusha team</h2>
          <p>Have other dates in mind? Tell us when you can travel and how many people are coming. We’ll help you find a group or plan a private trip.</p>
          <div className="actions">
            <Action href={whatsapp("Hello AAA Express Adventure, I’d like to ask about joining a group.")} variant="whatsapp">WhatsApp</Action>
            <Action href="/inquiry" variant="glass">Send an enquiry</Action>
          </div>
        </div>
      </section>
      {packages.length > 0 && (
        <section className="section" id="packages" aria-labelledby="packages-heading">
          <div className="wrap">
            <div className="catalog-heading">
              <h2 id="packages-heading">{settings?.packageHeading || groupPageDefaults.packageHeading}</h2>
              <Action href="/safaris" variant="secondary">View all packages</Action>
            </div>
            <div className="trip-grid listing-grid">
              {packages.map((trip) => <TripCard key={trip.slug} trip={trip} catalog />)}
            </div>
          </div>
        </section>
      )}
    </SiteMain>
  );
}
