import Image from "next/image";
import Link from "next/link";
import { GuideGrid } from "@/components/guides";
import { Hero, SiteMain } from "@/components/shell";
import { Eyebrow, Photo, Promo } from "@/components/ui";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { asset, safariBookings, tato, tripadvisor } from "@/lib/site";

export const metadata = seo(
  "About Our Arusha Safari Company",
  "Meet AAA Express Adventure, an indigenous Tanzania safari company and TATO member in Arusha. Get to know our guides and the people planning your trip.",
  "/about",
  asset("94:952", "imgHeroImage"),
);
const reasons = [
  ["Based in Arusha", "Local expertise from people who live where you travel."],
  [
    "TATO member",
    "Find us in the Tanzania Association of Tour Operators membership directory.",
  ],
  [
    "Traveller reviews",
    "Read independent accounts on Tripadvisor and SafariBookings.",
  ],
  [
    "Tailor-made trips",
    "We plan each safari, trek and beach stay around your dates and interests.",
  ],
];
export default function AboutPage() {
  return (
    <SiteMain>
      <BreadcrumbSchema items={[["About us", "/about"]]} />
      <Hero
        node="94:952"
        title="Your local guide"
        emphasis="to East Africa."
        description="AAA Express Adventure Ltd is an indigenous tour operator from Arusha, crafting journeys across mainland Tanzania."
        crumb="About us"
      />
      <section className="section" data-section="our-story">
        <div className="wrap split about-story">
          <div className="copy">
            <Eyebrow>Our story</Eyebrow>
            <h2>Travel deep. Experience more.</h2>
            <p>
              From mountain climbs and wildlife safaris to Zanzibar and Mafia
              beach escapes, we plan journeys across Tanzania with a love for
              remote routes.
            </p>
            <p>
              Our founder, Jalala Ndosa, grew up in Tanzania and started the
              company out of a passion for wildlife. Today our driver guides,
              mountain guides and planners work from our office on India Street
              in Arusha.
            </p>
          </div>
          <div className="about-photos">
            <div className="photo-box">
              <Photo
                src={asset("94:1039", "imgFrame")}
                alt="The AAA Express team by a safari vehicle"
              />
            </div>
            <div className="photo-box">
              <Photo
                src={asset("94:1039", "imgFrame1")}
                alt="Guests travelling with AAA Express Adventure"
              />
            </div>
          </div>
        </div>
      </section>
      <section className="section tone" data-section="why-trust-us">
        <div className="wrap">
          <div className="section-heading">
            <Eyebrow>Why travel with us</Eyebrow>
            <h2>Let our local team guide your Tanzanian adventure</h2>
          </div>
          <div className="cards-four">
            {reasons.map(([name, text], i) => (
              <article className="fact-card" key={name}>
                <span className="step-number" aria-hidden="true">
                  {["⌖", "✓", "☆", "◎"][i]}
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
                "Born and raised in Tanzania, Jalala founded the company with a passion for wildlife.",
                "imgPortrait",
              ],
              [
                "Sharifa B Mohammed",
                "AAA Express Adventure",
                "Sharifa helps create opportunities for travellers to experience Tanzania’s wildlife.",
                "imgPortrait1",
              ],
            ].map(([name, role, text, img]) => (
              <article className="fact-card leader" key={name}>
                <div className="photo-box">
                  <Photo src={asset("94:1133", img)} alt={name} sizes="160px" />
                </div>
                <div>
                  <h3>{name}</h3>
                  <p>
                    <strong>{role}</strong>
                  </p>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <GuideGrid dedicated />
      <div className="wrap membership" data-section="memberships">
        <Link href={tato}>TATO member ↗</Link>
        <Link href={tripadvisor}>
          <Image
            src={asset("94:1207", "imgLogoTripadvisor")}
            width={24}
            height={24}
            alt=""
          />{" "}
          Tripadvisor ↗
        </Link>
        <Link href={safariBookings}>SafariBookings ↗</Link>
      </div>
      <Promo
        node="94:1231"
        title="Explore Tanzania"
        emphasis="with people who live it."
      />
    </SiteMain>
  );
}
