import Image, { type ImageProps } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  asset,
  maps,
  tripImage,
  tripPath,
  whatsapp,
  type Trip,
} from "@/lib/site";

export function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <span className="arrow" aria-hidden="true">
      {diagonal ? "↗" : "→"}
    </span>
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
  position,
  onLoad,
}: {
  src: string;
  alt: string;
  sizes?: string;
  eager?: boolean;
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
      quality={75}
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

export function TripCard({ trip, photo }: { trip: Trip; photo?: string }) {
  return (
    <article className="trip-card">
      <Link
        prefetch={false}
        className="trip-photo"
        href={tripPath(trip)}
        aria-label={trip.title}
      >
        <Photo
          src={photo || tripImage(trip)}
          alt={trip.alt}
          sizes="(max-width: 660px) 90vw, (max-width: 900px) 50vw, 31vw"
        />
        <span className="pill trip-days">
          <Icon node="9:705" name="imgGroup3" size={16} /> {trip.days}{" "}
          {trip.days === 1 ? "day" : "days"}
        </span>
      </Link>
      <h3>
        <Link prefetch={false} href={tripPath(trip)}>
          {trip.title}
        </Link>
      </h3>
      <p className="trip-meta">
        <span>
          <Icon node="9:705" name="imgGroup4" size={16} /> {trip.budget}
        </span>
        <span>
          <Icon node="9:705" name="imgGroup5" size={16} /> {trip.stay}
        </span>
        <span>
          <LineIcon name="compass" size={16} /> {trip.activity}
        </span>
      </p>
      <div className="trip-bottom">
        <span>
          <Icon node="9:705" name="imgIconCheck" size={16} /> Free quote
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
}: {
  title: string;
  items: string[];
}) {
  return (
    <section className="highlights-section" data-section="trip-highlights">
      <div className="wrap trip-highlights">
        <h2>{title}</h2>
        <ul className="highlight-items">
          {items.map((name, i) => (
            <li key={name}>
              <span aria-hidden="true">
                <Icon
                  node="91:957"
                  name={
                    [
                      "imgGroup",
                      "imgGroup1",
                      "imgIconPaw",
                      "imgGroup2",
                      "imgGroup3",
                    ][i]
                  }
                  size={22}
                />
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
  title = "Karibu",
  emphasis = "Tanzania.",
  text = "Tell us your dates, group and budget. Our Arusha team will put together a free quote.",
  href = "/inquiry",
  children,
}: {
  node: string;
  title?: string;
  emphasis?: string;
  text?: string;
  href?: string;
  children?: ReactNode;
}) {
  const home = node === "23:328";
  return (
    <section
      className={"promo-wrap section " + (home ? "home-promo-wrap" : "")}
      data-promo={node.replace(":", "-")}
      data-section="plan-your-trip"
    >
      <div className={home ? "promo promo-home" : "promo promo-split"}>
        <Photo
          src={asset(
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
            <Eyebrow>Let’s plan your trip</Eyebrow>
          )}
          <h2>
            {title} <em>{emphasis}</em>
          </h2>
          <p>{text}</p>
          <div className="actions">
            <Action href={href}>
              {home ? "Get free quote" : "Plan my trip"}
            </Action>
            {home ? (
              <Link
                prefetch={false}
                className="action secondary promo-whatsapp"
                href={whatsapp()}
              >
                <span>
                  <Icon node={node} name="imgGlyph" size={23} />
                </span>{" "}
                WhatsApp +255 784 281 316
              </Link>
            ) : (
              <Action href={whatsapp()} variant="glass">
                WhatsApp
              </Action>
            )}
          </div>
        </div>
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
