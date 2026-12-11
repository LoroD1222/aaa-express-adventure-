import { connection } from "next/server";
import { GroupSchedule } from "@/components/group-schedule";
import { Hero, SiteMain } from "@/components/shell";
import { Action, Promo } from "@/components/ui";
import { ReviewList } from "@/components/catalog";
import { todayInArusha } from "@/lib/booking-date";
import { getGroupDepartures } from "@/lib/group-departures";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import "./schedule.css";

const photo = "/itinerary-photos/client/aaa-safari-vehicle-guests.webp";
const alt = "Travellers beside an AAA Express Adventure safari vehicle";
export const metadata = seo("Join a Group in Tanzania", "Find scheduled Tanzania group trips, compare dates and prices, and request a place with AAA Express Adventure.", "/join-group", photo, alt);

export default async function JoinGroupPage() {
  await connection();
  const departures = await getGroupDepartures();
  return (
    <SiteMain>
      <BreadcrumbSchema items={[["Join Group", "/join-group"]]} />
      <Hero node="join-group" crumb="Join Group" title="Join a group" emphasis="in Tanzania."
        description="Travel with other guests on a scheduled safari or trek. Choose a departure and our Arusha team will confirm availability with you."
        image={photo} imageAlt={alt}>
        <div className="actions">
          <Action href="#group-departures">View group dates</Action>
          <Action href="/inquiry" variant="glass">Ask about a trip</Action>
        </div>
      </Hero>
      <GroupSchedule departures={departures} today={todayInArusha()} />
      <Promo node="93:1025" image="/itinerary-photos/location/aaa-safari-guests.webp" title="Have other" emphasis="dates in mind?"
        text="Tell our Arusha team when you can travel and how many people are coming." primaryLabel="Ask about dates" />
      <ReviewList node="78:335" limit={3} />
    </SiteMain>
  );
}
