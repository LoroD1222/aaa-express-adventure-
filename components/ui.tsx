import Image, { type ImageProps } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  asset,
  logo,
  maps,
  tato,
  tripadvisor,
  tripadvisorLogo,
  tripadvisorReviewCount,
  tripImage,
  tripPath,
  whatsapp,
  type Trip,
} from "@/lib/site";

export function Arrow({ diagonal = false, back = false }: { diagonal?: boolean; back?: boolean }) {
  return (
    <span className="arrow" data-diagonal={diagonal || undefined} data-back={back || undefined} aria-hidden="true" />
  );
}
export function Action({
  href,
  children,
  variant = "primary",
  diagonal,
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "glass" | "whatsapp";
  diagonal?: boolean;
  className?: string;
}) {
  return (
    <Link
      prefetch={false}
      className={"action " + variant + " " + className}
      href={href}
    >
      {children}
      <Arrow diagonal={diagonal ?? variant === "primary"} />
    </Link>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="eyebrow">
      <i aria-hidden="true" />
      {children}
    </span>
  );
}
export function Photo({
  src,
  alt,
  sizes = "(max-width: 720px) 100vw, 45vw",
  eager = false,
  quality = 75,
  position,
  onLoad,
}: {
  src: string;
  alt: string;
  sizes?: string;
  eager?: boolean;
  quality?: 75 | 85;
  position?: string;
  onLoad?: ImageProps["onLoad"];
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : undefined}
      fetchPriority={eager ? "high" : undefined}
      quality={quality}
      onLoad={onLoad}
      style={position ? { objectPosition: position } : undefined}
    />
  );
}
export function Icon({
  node,
  name,
  size = 20,
}: {
  node: string;
  name: string;
  size?: number;
}) {
  return (
    <Image
      src={asset(node, name, "svg")}
      alt=""
      width={size}
      height={size}
      unoptimized
    />
  );
}

const lineIcons = {
  tent: <><path d="M2 20 12 4l10 16H2Z" /><path d="m9 20 3-6 3 6" /></>,
  lodge: <><path d="m3 10 9-7 9 7M5 9v12h14V9M10 21v-7h4v7" /></>,
  sparkles: <><path d="M12 3c0 5 4 9 9 9-5 0-9 4-9 9 0-5-4-9-9-9 5 0 9-4 9-9ZM19 3v4m-2-2h4" /></>,
  pin: (
    <>
      <path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  "badge-check": (
    <>
      <circle cx="12" cy="9" r="6" />
      <path d="m9.5 9 1.7 1.7 3.3-3.4M8 14l-2 7 6-2.5 6 2.5-2-7" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </>
  ),
};

export function LineIcon({ name, size = 20 }: { name: keyof typeof lineIcons; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {lineIcons[name]}
    </svg>
  );
}

export function TripCard({ trip, photo, summary, featured = false, catalog = false }: {
  trip: Trip;
  photo?: string;
  summary?: string;
  featured?: boolean;
  catalog?: boolean;
}) {
  const iconSet = catalog ? "84:668" : "9:705";
  return (
    <article className="trip-card">
      <Link
        prefetch={false}
        className="trip-photo"
        href={tripPath(trip)}
        aria-label={trip.title}
      >
        <Photo
          src={trip.cardPhoto?.src ?? (photo || tripImage(trip))}
          alt={trip.cardPhoto?.alt ?? trip.alt}
          position={trip.cardPhoto?.position}
          quality={trip.cardPhoto?.highQuality ? 85 : undefined}
          sizes="(max-width: 660px) 90vw, (max-width: 900px) 50vw, 31vw"
        />
        <span className="pill trip-days">
          <Icon node={iconSet} name={catalog ? "card-calendar" : "imgGroup3"} size={featured || catalog ? 14 : 16} /> {trip.days}{" "}
          {trip.days === 1 ? "day" : "days"}
        </span>
      </Link>
      <div className="trip-copy">
        <h3>
          <Link prefetch={false} href={tripPath(trip)}>
            {trip.title}
          </Link>
        </h3>
        <p className="trip-meta">
          <span>
            <Icon node={iconSet} name={catalog ? "card-group" : "imgGroup4"} size={16} /> {trip.budget}
          </span>
          <span>
            <Icon node={iconSet} name={catalog ? "card-stay" : "imgGroup5"} size={16} /> {trip.stay}
          </span>
          <span>
            {catalog ? <Icon node={iconSet} name="card-activity" size={16} /> : featured
              ? <Icon node={iconSet} name="imgGroup6" size={16} /> : <LineIcon name="compass" size={16} />} {trip.activity}
          </span>
        </p>
        {summary && <p className="trip-summary">{summary}</p>}
      </div>
      <div className="trip-bottom">
        <span>
          <Icon node={iconSet} name={catalog ? "card-check" : "imgIconCheck"} size={featured || catalog ? 18 : 16} />
          {featured && trip.budget === "Private group" ? "Private tour · Free quote" : "Free quote"}
        </span>
        <Link
          prefetch={false}
          href={tripPath(trip)}
          aria-label={"View trip, " + trip.title}
        >
          View trip <Arrow diagonal />
        </Link>
      </div>
    </article>
  );
}
export function Highlights({
  title,
  items,
  icons,
}: {
  title: ReactNode;
  items: string[];
  icons?: ReactNode[];
}) {
  const defaultIcons = ["imgGroup", "imgGroup1", "imgIconPaw", "imgGroup2", "imgGroup3"];
  return (
    <section className="highlights-section" data-section="trip-highlights">
      <div className="wrap trip-highlights">
        <h2>{title}</h2>
        <ul className="highlight-items">
          {items.map((name, i) => (
            <li key={name}>
              <span aria-hidden="true">
                {icons?.[i] ?? <Icon
                  node="91:957"
                  name={defaultIcons[i % defaultIcons.length]}
                  size={22}
                />}
              </span>
              <strong>{name}</strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
export function Faq({
  items,
  title = "Frequently asked questions",
  id = "faq",
  eyebrow = "Good to know",
  compact = false,
}: {
  items: string[][];
  title?: string;
  id?: string;
  eyebrow?: string;
  compact?: boolean;
}) {
  return (
    <section className={compact ? "section faq-compact" : "section tone"} id={id} data-section={id}>
      <div className="wrap faq-layout">
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2>{title}</h2>
          {!compact && (
            <>
              <p>
                Have a question about your route, dates or accommodation? Our Arusha
                team can help.
              </p>
              <Action href="/inquiry" variant="secondary">
                Ask our team
              </Action>
            </>
          )}
        </div>
        <div className="faq-list">
          {items.map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>
                {q}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Promo({
  node,
  image,
  title = "Karibu",
  emphasis = "Tanzania.",
  text = "Tell us your dates, group and budget. Our Arusha team will put together a free quote.",
  href = "/inquiry",
  layout,
  primaryLabel,
  children,
}: {
  node: string;
  image?: string;
  title?: string;
  emphasis?: string;
  text?: string;
  href?: string;
  layout?: "planning";
  primaryLabel?: string;
  children?: ReactNode;
}) {
  const home = node === "23:328";
  const planning = layout === "planning";
  return (
    <section
      className={"promo-wrap section" + (home ? " home-promo-wrap" : planning ? " planning-promo" : "")}
      data-promo={node.replace(":", "-")}
      data-section="plan-your-trip"
    >
      <div className={"promo wrap " + (home ? "promo-home" : "promo-split")}>
        <Photo
          src={image ?? asset(
            node,
            node === "23:328" ? "imgCtaSceneMatchesHero" : "imgPhoto",
          )}
          alt=""
          sizes="100vw"
        />
        <div className="shade" />
        <div className="promo-content">
          {home ? (
            <span className="eyebrow">
              <Icon node={node} name="imgFlagArt" size={18} /> Let’s plan your
              trip
            </span>
          ) : (
            <Eyebrow>{planning ? "Start planning" : "Let’s plan your trip"}</Eyebrow>
          )}
          <h2>
            {title} <em>{emphasis}</em>
          </h2>
          <p>{text}</p>
          <div className="actions">
            <Action href={href}>
              {primaryLabel ?? (home ? "Get free quote" : planning ? "Start planning" : "Plan my trip")}
            </Action>
            {home || planning ? (
              <Link
                prefetch={false}
                className="action secondary promo-whatsapp"
                href={whatsapp()}
              >
                <span>
                  {planning ? (
                    <Image src={asset("77:484", "whatsapp", "svg")} alt="" width={16} height={16} unoptimized />
                  ) : <Icon node={node} name="imgGlyph" size={23} />}
                </span>{" "}
                {planning ? "WhatsApp us" : "WhatsApp +255 784 281 316"}
              </Link>
            ) : (
              <Action href={whatsapp()} variant="glass">
                WhatsApp
              </Action>
            )}
          </div>
          {planning && (
            <div className="safari-promo-trust">
              <Link prefetch={false} href={tripadvisor} aria-label={`${tripadvisorReviewCount} reviews on Tripadvisor`}>
                <Image src={tripadvisorLogo} alt="" width={18} height={18} /> {tripadvisorReviewCount} reviews
              </Link>
              <Link prefetch={false} href={tato}>
                <Image src={asset("77:484", "member", "svg")} alt="" width={14} height={14} unoptimized /> TATO member
              </Link>
              <span>
                <Image src={asset("77:484", "reply-clock", "svg")} alt="" width={14} height={14} unoptimized /> Reply within 24h
              </span>
            </div>
          )}
        </div>
        {planning && (
          <div className="safari-promo-badge">
            <Image src={logo} alt="" width={36} height={40} />
            <span>Proudly Tanzanian <small>Locally owned in Arusha</small></span>
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
export function ContactMap() {
  return (
    <a
      className="contact-map"
      href={maps}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="contact-map-art">
        <Image
          src={asset("96:1284", "map", "svg")}
          alt=""
          width={210}
          height={200}
          unoptimized
        />
        <span className="contact-map-pin">We’re here · Arusha</span>
      </span>
      <span className="contact-map-caption">India Street, Arusha 23101</span>
    </a>
  );
}
