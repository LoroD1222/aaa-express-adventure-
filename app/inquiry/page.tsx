import Link from "next/link";
import { isBookingMonth, todayInArusha } from "@/lib/booking-date";
import { InquiryForm } from "@/components/inquiry-form";
import { Hero, SiteMain } from "@/components/shell";
import { Icon, Photo } from "@/components/ui";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import {
  address,
  asset,
  maps,
  mobile,
  office,
  tato,
  whatsapp,
} from "@/lib/site";
import { getTripContent } from "@/lib/trip-content";
import { destinationsMaxLength, lodgeTypes, tripTypes, type Prefill } from "@/lib/inquiry";

export const metadata = seo(
  "Plan Your Tanzania Trip",
  "Request a tailor-made Tanzania safari, Kilimanjaro trek or Zanzibar holiday quote from the local AAA Express Adventure team. Contact us in Arusha.",
  "/inquiry",
  asset("93:938", "imgHeroImage"),
);

const nextSteps = [
  [
    "We read your request",
    "A local planner in Arusha reviews your dates, group and budget.",
  ],
  [
    "You get a free quote",
    "We put together an itinerary around your dates and interests.",
  ],
  [
    "We fine-tune it together",
    "Adjust parks, lodges and days with your planner.",
  ],
  [
    "Pack your bags",
    "Your planner coordinates the parks, permits, lodges and transfers in your itinerary.",
  ],
];
const contactRows = [
  { label: "Office", icon: "contact-phone", text: office, href: "tel:+255272545823" },
  { label: "Address", icon: "contact-pin", text: address, href: maps },
  { label: "Member", icon: "contact-member", text: "Tanzania Association of Tour Operators (TATO)", href: tato },
];
export default async function InquiryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const get = (key: string) =>
    typeof query[key] === "string" ? (query[key] as string) : "";
  const number = (key: string, max: number) => {
    const n = Number(get(key));
    return Number.isInteger(n) && n > 0 && n <= max ? n : undefined;
  };
  const tripSlug = get("trip");
  const trip = tripSlug ? (await getTripContent()).bySlug.get(tripSlug) : undefined;
  const queryType = tripTypes.find((t) => t === get("type"));
  const today = todayInArusha();
  const requestedMonth = get("month");
  const preferredMonth =
    isBookingMonth(requestedMonth) && requestedMonth >= today.slice(0, 7)
      ? requestedMonth
      : undefined;
  const tripType =
    trip?.type === "Kilimanjaro"
      ? "Kilimanjaro trek"
      : trip?.type === "Day trips"
        ? "Day trip"
        : trip?.type === "Cultural"
          ? "Cultural tour"
          : trip
            ? "Wildlife safari"
            : undefined;
  const initial: Prefill = {
    type: queryType || tripType,
    days: number("days", 60) || trip?.days,
    adults: number("adults", 30),
    lodge: lodgeTypes.find((t) => t === get("lodge")),
    destinations: get("parks").replace(/\s+/g, " ").trim().slice(0, destinationsMaxLength),
    message: trip && "Trip: " + trip.title,
  };
  return (
    <SiteMain>
      <BreadcrumbSchema items={[["Plan your trip", "/inquiry"]]} />
      <Hero
        node="93:938"
        title="Let’s plan your"
        emphasis="Tanzania trip."
        description="Tell us a little about your dream trip. Our Arusha team replies with a free, tailor-made quote within 24 hours."
        crumb="Plan your trip"
      />
      <section className="section inquiry-section" data-section="inquiry">
        <div className="wrap inquiry-layout">
          <InquiryForm
            initial={initial}
            today={today}
            preferredMonth={preferredMonth}
          />
          <aside className="inquiry-aside">
            <div className="inquiry-chat-card">
              <div className="inquiry-chat-heading">
                <span className="inquiry-chat-icon"><Icon node="93:1025" name="contact-whatsapp" size={16} /></span>
                <div><h3>Prefer to chat?</h3><p>Message our Arusha team</p></div>
              </div>
              <Link prefetch={false} className="action primary" href={whatsapp()}>WhatsApp {mobile}</Link>
            </div>
            <div>
              <h3>Visit or call us</h3>
              <dl>
                {contactRows.map(({ label, icon, text, href }) => (
                  <div className="inquiry-contact-row" key={label}>
                    <dt><span><Icon node="93:1025" name={icon} size={18} /></span>{label}</dt>
                    <dd><Link prefetch={false} href={href}>{text}</Link></dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure className="photo-box">
              <Photo
                src={asset("93:1025", "imgPhoto")}
                alt="AAA Express Adventure safari guides in Arusha"
              />
              <figcaption>Your guides are waiting in Arusha</figcaption>
            </figure>
          </aside>
        </div>
      </section>
      <section className="section next-steps" data-section="what-happens-next">
        <div className="wrap">
          <h2>What happens next</h2>
          <div className="cards-four">
            {nextSteps.map(([title, text], i) => (
              <article className="fact-card" key={title}>
                <span className="step-number">{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </SiteMain>
  );
}
