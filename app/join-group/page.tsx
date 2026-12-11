import { connection } from "next/server";
import { HomeStories } from "@/components/catalog";
import { GroupSchedule } from "@/components/group-schedule";
import { Navigation } from "@/components/navigation";
import { SiteMain } from "@/components/shell";
import { Action, Icon, LineIcon, Photo } from "@/components/ui";
import { todayInArusha } from "@/lib/booking-date";
import { getGroupDepartures, scheduleDepartures } from "@/lib/group-departures";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { asset, whatsapp } from "@/lib/site";
import "../home.css";
import "./schedule.css";

const cover = "/itinerary-photos/legacy/marangu-trekkers.webp";
const coverAlt = "A group of hikers following the rocky trail beneath Mount Kilimanjaro";
export const metadata = seo(
  "Join a Group in Tanzania | Kilimanjaro Climbs & Safaris",
  "Explore Tanzania group departures with AAA Express Adventure. Compare Kilimanjaro routes, dates, prices and deposits, then ask our Arusha team about joining a group.",
  "/join-group", cover, coverAlt,
);

export default async function JoinGroupPage() {
  await connection();
  const departures = scheduleDepartures(await getGroupDepartures());
  return (
    <SiteMain>
      <BreadcrumbSchema items={[["Join Group", "/join-group"]]} />
      <section className="group-hero" aria-labelledby="group-heading">
        <Photo src={cover} alt={coverAlt} sizes="100vw" eager quality={85} />
        <div className="group-hero-overlay" />
        <Navigation />
        <div className="wrap group-hero-content">
          <p className="group-kicker">Climb together</p>
          <h1 id="group-heading">Join a group.<br />Explore Tanzania together.</h1>
          <p className="group-intro">Find fellow travellers for a Kilimanjaro climb or a Tanzania safari. Choose your dates and our local team will help you join the group.</p>
          <div className="actions">
            <Action href="#group-departures">View group dates</Action>
            <Action href="/inquiry" variant="glass">Ask about a trip</Action>
          </div>
          <ul className="group-benefits">
            <li><Icon node="84:668" name="card-group" size={28} /><span><b>Small groups</b>Shared pace, personal support</span></li>
            <li><LineIcon name="compass" size={28} /><span><b>Local guiding team</b>Based in Arusha, Tanzania</span></li>
            <li><LineIcon name="clock" size={28} /><span><b>Scheduled departures</b>Choose a route and travel date</span></li>
          </ul>
        </div>
      </section>
      <GroupSchedule departures={departures} today={todayInArusha()} />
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
      <HomeStories />
    </SiteMain>
  );
}
