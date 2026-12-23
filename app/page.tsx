import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { todayInArusha } from "@/lib/booking-date";
import { Navigation } from "@/components/navigation";
import { HomeMotion } from "@/components/home-motion";
import { HeroBackgroundVideo } from "@/components/hero-background-video";
import { SiteMain } from "@/components/shell";
import { Action, Arrow, Eyebrow, Icon, Photo, Promo } from "@/components/ui";
import {
  DestinationGrid,
  HomeStories,
  TripCarousel,
} from "@/components/catalog";
import { GuideGrid } from "@/components/guides";
import { Planner } from "@/components/planner";
import { TravelGuideLinks } from "@/components/travel-guide-links";
import {
  asset,
  planningFaq,
  tato,
  tripadvisor,
  tripadvisorLogo,
  tripadvisorReviewCount,
} from "@/lib/site";
import { seo } from "@/lib/seo";
import { getTripContent } from "@/lib/trip-content";
import { itineraryCollectionsPath } from "@/lib/itinerary-collections";
import {
  bundledDesktopHeroPoster,
  bundledDesktopHeroVideo,
  bundledMobileHeroPoster,
  bundledMobileHeroVideo,
  desktopHeroMedia,
  mobileHeroMedia,
} from "@/lib/home-hero-media";
import "./home.css";

export const metadata = seo(
  "Tanzania Safari Tours | AAA Express Adventure",
  "Explore Tanzania wildlife safaris, Kilimanjaro treks and Zanzibar holidays with a local tour operator in Arusha. Plan a private or group trip with AAA Express Adventure.",
  "/",
);
export const revalidate = 86400;

const homeFacts = [
  {
    value: tripadvisorReviewCount,
    label: "Traveller reviews on Tripadvisor",
    href: tripadvisor,
    icon: "stat-star",
    width: 17.9334,
    height: 17.2917,
  },
  {
    value: "9",
    label: "Parks & destinations we cover",
    href: "/destinations",
    icon: "stat-pin",
    width: 14.6333,
    height: 18.3,
  },
  {
    value: "TATO",
    label: "Member, Tanzania Association of Tour Operators",
    href: tato,
    icon: "stat-shield",
    width: 16.4667,
    height: 18.3,
  },
  {
    value: "24h",
    label: "Free quote, no payment needed",
    href: "/inquiry",
    icon: "stat-clock",
    width: 18.3,
    height: 18.3,
  },
];

function Migration() {
  const monthNumber = new Date().getUTCMonth();
  const month = new Intl.DateTimeFormat("en", {
    month: "long",
    timeZone: "UTC",
  }).format(new Date());
  const season =
    monthNumber === 11 || monthNumber < 3 ? 0 : monthNumber < 6 ? 1 : 2;
  const stages = [
    ["Calving · South", "Dec – Mar", "Southern Serengeti"],
    ["Trek west", "Apr – Jun", "Western Serengeti"],
    ["Crossings · North", "Jul – Nov", "Northern Serengeti"],
  ];
  return (
    <Link
      prefetch={false}
      className="migration"
      href="/destinations/serengeti#migration"
    >
      <div className="migration-top">
        <span>
          <i />
          Great migration
        </span>
        <b>{month}</b>
      </div>
      <p>
        Typical herd location<strong>{stages[season][2]}</strong>
      </p>
      <div className="migration-seasons">
        {stages.map(([name, dates], i) => (
          <span className={i === season ? "active" : ""} key={name}>
            {name}
            <small>{dates}</small>
          </span>
        ))}
      </div>
    </Link>
  );
}
function HomeHeroPhoto({
  mobilePoster,
  desktopPoster,
}: {
  mobilePoster?: string;
  desktopPoster?: string;
}) {
  const mobilePhoto = mobilePoster || asset("9:69", "imgHeroMobile", "avif");
  const mobileMedia = mobilePoster ? mobileHeroMedia : "(max-width: 430px)";
  const mobileType = mobilePoster ? undefined : "image/avif";
  const { props } = getImageProps({
    src: asset("9:69", "imgHeroImage"),
    alt: "Wildebeest on the plains of Tanzania",
    fill: true,
    sizes: "calc(100vw - 40px)",
    loading: "eager",
    fetchPriority: "high",
    quality: 75,
  });
  return (
    <>
      <link
        rel="preload"
        as="image"
        href={mobilePhoto}
        media={mobileMedia}
        type={mobileType}
        fetchPriority="high"
      />
      {desktopPoster && (
        <link rel="preload" as="image" href={desktopPoster} media={desktopHeroMedia} fetchPriority="high" />
      )}
      <picture className="home-hero-art">
        <source media={mobileMedia} type={mobileType} srcSet={mobilePhoto} />
        {desktopPoster && <source media={desktopHeroMedia} srcSet={desktopPoster} />}
        <img {...props} />
      </picture>
    </>
  );
}

export default async function Home() {
  const { featured } = await getTripContent();
  const month = todayInArusha().slice(0, 7);
  const mobileSetting = process.env.HOME_HERO_VIDEO_SRC?.trim();
  const mobileVideo = mobileSetting ?? bundledMobileHeroVideo;
  const desktopVideo = process.env.HOME_HERO_DESKTOP_VIDEO_SRC?.trim()
    ?? (mobileSetting === "" ? "" : bundledDesktopHeroVideo);
  const mobilePoster = mobileVideo
    ? process.env.HOME_HERO_VIDEO_POSTER?.trim() || (mobileVideo === bundledMobileHeroVideo ? bundledMobileHeroPoster : undefined)
    : undefined;
  const desktopPoster = desktopVideo
    ? process.env.HOME_HERO_DESKTOP_VIDEO_POSTER?.trim() || (desktopVideo === bundledDesktopHeroVideo ? bundledDesktopHeroPoster : undefined)
    : undefined;
  return (
    <SiteMain>
      <section className="home-hero" data-section="hero">
        <div className="hero-frame">
          <div className="home-hero-media">
            <HomeHeroPhoto mobilePoster={mobilePoster} desktopPoster={desktopPoster} />
            {(mobileVideo || desktopVideo) && <HeroBackgroundVideo mobile={mobileVideo} desktop={desktopVideo} />}
            <div className="shade" />
          </div>
          <Navigation />
          <div className="home-hero-copy">
            <h1>
              <span className="home-hero-line"><span>Tanzania,</span></span>{" "}
              <em className="home-hero-line"><span>the wild way.</span></em>
            </h1>
            <p className="home-hero-lead">
              Wildlife safaris, Kilimanjaro treks, walking safaris, cultural
              experiences and Zanzibar beach holidays, from an indigenous tour
              operator in Arusha.
            </p>
            <div className="actions">
              <Link prefetch={false} href="/inquiry" className="action primary home-hero-primary">
                <span className="home-hero-label">Plan my Tanzania trip</span>
                <Arrow diagonal />
              </Link>
              <Action href="/safaris" variant="secondary">
                Explore safaris
              </Action>
            </div>
          </div>
          <Link prefetch={false} className="hero-proof" href="/reviews">
            <Image src={tripadvisorLogo} width={24} height={24} alt="" />{" "}
            Traveller reviews on Tripadvisor · TATO member
          </Link>
          <Migration />
        </div>
        <a
          className="circle primary scroll-down"
          href="#planner"
          aria-label="Scroll to trip planner"
        >
          <Icon node="9:69" name="imgIconArrowDown" size={26} />
        </a>
      </section>
      <section className="section" id="planner" data-section="trip-planner">
        <div className="wrap split planner-layout">
          <div className="copy">
            <Eyebrow>Plan your trip</Eyebrow>
            <h2>Plan your whole safari in one place</h2>
            <p>
              Private or group safaris to the Serengeti, Ngorongoro, Tarangire
              and beyond, adjusted to your interests, time and budget.
            </p>
            <div className="planner-features">
              <div className="feature">
                <span aria-hidden="true">◫</span>
                <div>
                  <h3>Choose your adventure</h3>
                  <p>
                    Wildlife safaris, Kilimanjaro, Mount Meru and Oldonyo Lengai
                    treks, walking safaris, cultural visits and Zanzibar
                    beaches.
                  </p>
                </div>
              </div>
              <div className="feature">
                <span aria-hidden="true">◎</span>
                <div>
                  <h3>Go beyond the guidebook</h3>
                  <p>
                    Remote routes, walking safaris and village visits with local
                    hosts. Travel deep, experience more.
                  </p>
                </div>
              </div>
            </div>
            <TravelGuideLinks
              label="Plan with our travel guides"
              links={[{ href: itineraryCollectionsPath, label: "Compare itineraries by length" }]}
            />
          </div>
          <Planner initialMonth={month} />
        </div>
      </section>
      <section className="section tone home-about" data-section="about">
        <div className="wrap">
          <div className="split home-about-row">
            <div className="photo-box">
              <Photo
                src={asset("9:677", "imgPhotoOurGuides")}
                alt="AAA Express Adventure guides with a safari vehicle"
                sizes="(max-width: 660px) 89vw, (max-width: 1440px) 37vw, 520px"
              />
            </div>
            <div className="copy">
              <Eyebrow>Who we are</Eyebrow>
              <h2 className="story-statement">
                We’re an indigenous tour operator from Arusha, crafting journeys
                across mainland Tanzania.{" "}
                <span className="muted">
                  From mountain climbs and wildlife safaris to Zanzibar and
                  Mafia beach escapes, we love the remote, off-the-beaten-path
                  routes. Travel deep. Experience more.
                </span>
              </h2>
              <Action href="/about" variant="secondary">
                More about us
              </Action>
            </div>
          </div>
          <div className="facts-grid">
            {homeFacts.map(({ value, label, href, icon, width, height }) => (
              <Link key={value} prefetch={false} href={href}>
                <span className="fact-heading">
                  <span className="fact-icon" aria-hidden="true">
                    <Image src={asset("9:677", icon, "svg")} alt="" width={width} height={height} unoptimized />
                  </span>
                  <strong>{value}</strong>
                </span>
                <span className="fact-description">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <DestinationGrid home />
      <TripCarousel items={featured} />
      <GuideGrid />
      <HomeStories />
      <Promo
        node="23:328"
        text="Tell us your dates, group and budget. You’ll get a free quote within 24 hours. No payment needed now."
      >
        <section
          className="home-faq wrap"
          id="faq"
          data-section="quick-questions"
          aria-label="Quick safari planning questions"
        >
          {planningFaq.map(([q, a], i) => (
            <details key={q} open>
              <summary>
                <span aria-hidden="true">
                  <Icon node="23:328" name={"imgGroup" + (i + 1)} size={23} />
                </span>
                {q}
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </Promo>
      <HomeMotion />
    </SiteMain>
  );
}
