import Image from "next/image";
import Link from "next/link";
import { GuideGrid } from "@/components/guides";
import { Hero, SiteMain } from "@/components/shell";
import { Eyebrow, Photo, Promo } from "@/components/ui";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { asset, logo, safariBookings, tato, tripadvisor, tripadvisorReviewCount } from "@/lib/site";
import "./about.css";

export const metadata = seo(
  "About Our Arusha Safari Company",
  "Meet AAA Express Adventure, an indigenous Tanzania safari company and TATO member in Arusha. Get to know our guides and the people planning your trip.",
  "/about",
  asset("94:952", "imgHeroImage"),
);
const reasons = [
  ["pin", "Based in Arusha", "Local expertise from people who live where you travel."],
  [
    "shield",
    "TATO member",
    "Registered with the Tanzania Association of Tour Operators.",
  ],
  [
    "star",
    `${tripadvisorReviewCount} reviews`,
    "Rated by travellers on Tripadvisor.",
  ],
  [
    "route",
    "Tailor-made trips",
    "Every safari, trek and beach stay planned around you.",
  ],
];
export default function AboutPage() {
  return (
    <SiteMain className="about-page">
      <BreadcrumbSchema items={[["About us", "/about"]]} />
      <Hero
        node="94:952"
        title="Your local guide"
        emphasis="to East Africa."
        description="AAA Express Adventure Ltd is an indigenous tour operator from Arusha, crafting journeys across mainland Tanzania."
        crumb="About us"
      />
      <section className="section about-story-section" data-section="our-story">
        <div className="wrap split about-story">
          <div className="copy">
            <Eyebrow>Our story</Eyebrow>
            <h2>Travel deep. Experience more.</h2>
            <p>
              From epic mountain climbs and wildlife safaris to pristine
              Zanzibar and Mafia beach escapes, we plan journeys across mainland
              Tanzania with a love for remote, off-the-beaten-path routes.
            </p>
            <p>
              Our founder, Jalala Ndosa, was born and raised in Tanzania and
              started the company with a strong passion for wildlife. Today our
              team of driver guides, mountain guides and planners still works
              from our office on India Street in Arusha.
            </p>
          </div>
          <div className="about-photos">
            <div className="photo-box">
              <Photo
                src={asset("94:1039", "imgFrame")}
                alt="The AAA Express team by a safari vehicle"
                sizes="(max-width: 720px) 60vw, 360px"
              />
            </div>
            <div className="photo-box">
              <Photo
                src={asset("94:1039", "imgFrame1")}
                alt="A local host outside a thatched house"
                sizes="(max-width: 720px) 45vw, 260px"
              />
            </div>
            <div className="about-story-badge">
              <Image src={logo} alt="" width={32} height={35} />
              Proudly Tanzanian · Arusha
            </div>
          </div>
        </div>
      </section>
      <section className="section tone about-trust" data-section="why-trust-us">
        <div className="wrap">
          <div className="section-heading">
            <Eyebrow>Why trust our team</Eyebrow>
            <h2>Let our local team guide <span>your Tanzanian adventure</span></h2>
          </div>
          <div className="cards-four">
            {reasons.map(([icon, name, text]) => (
              <article className="fact-card" key={name}>
                <span className="about-trust-icon" aria-hidden="true">
                  <img src={asset("94:1094", icon, "svg")} alt="" />
                </span>
                <h3>{name}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section leadership" data-section="leadership">
        <div className="wrap">
          <div className="section-heading">
            <Eyebrow>Our team</Eyebrow>
            <h2>The people behind every trip</h2>
          </div>
          <div className="leaders">
            {[
              [
                "Jalala Ndosa",
                "Managing Director / CEO",
                "Born and raised in Tanzania, founded the company with a strong passion for wildlife.",
                "imgPortrait",
              ],
              [
                "Sharifa B Mohammed",
                "Sales & Reservation Manager",
                "Passionate about creating opportunities for travellers to experience Tanzania’s wildlife in a premium way.",
                "imgPortrait1",
              ],
            ].map(([name, role, text, img]) => (
              <article className="leader" key={name}>
                <div className="photo-box">
                  <Photo src={asset("94:1133", img)} alt={name} sizes="140px" />
                </div>
                <div className="leader-copy">
                  <h3>{name}</h3>
                  <p className="leader-role">{role}</p>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <GuideGrid dedicated />
      <nav className="wrap membership" data-section="memberships" aria-labelledby="about-memberships">
        <h2 id="about-memberships">Trusted &amp; registered</h2>
        <ul>
          <li>
            <Link href={tato}>
              <img src={asset("77:484", "member", "svg")} alt="" />
              TATO
            </Link>
          </li>
          <li>
            <Link href={tripadvisor}>
              <Image src={asset("94:1207", "imgLogoTripadvisor")} width={22} height={22} alt="" />
              Tripadvisor
            </Link>
          </li>
          <li>
            <Link href={safariBookings}>
              <img src={asset("77:484", "member", "svg")} alt="" />
              SafariBookings
            </Link>
          </li>
        </ul>
      </nav>
      <Promo
        node="94:1231"
        layout="planning"
        title="Explore Tanzania"
        emphasis="with people who live it."
        text="Tell us your dates and budget. Our Arusha team will plan a trip around you, with a free quote within 24 hours."
      />
    </SiteMain>
  );
}
