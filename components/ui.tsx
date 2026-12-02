import Image from "next/image";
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
}: {
  src: string;
  alt: string;
  sizes?: string;
  eager?: boolean;
  position?: string;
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
          sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 31vw"
        />
        <span className="pill trip-days">
          <span aria-hidden="true">▣</span> {trip.days}{" "}
          {trip.days === 1 ? "day" : "days"}
        </span>
      </Link>
      <h3>
        <Link prefetch={false} href={tripPath(trip)}>
          {trip.title}
        </Link>
      </h3>
      <p className="trip-meta">
        <span>♧ {trip.budget}</span>
        <span>⌂ {trip.stay}</span>
        <span>✳ {trip.activity}</span>
      </p>
      <div className="trip-bottom">
        <span>✓ Free quote</span>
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
export function Faq({
  items,
  title = "Frequently asked questions",
  id = "faq",
}: {
  items: string[][];
  title?: string;
  id?: string;
}) {
  return (
    <section className="section tone" id={id} data-section={id}>
      <div className="wrap faq-layout">
        <div>
          <Eyebrow>Good to know</Eyebrow>
          <h2>{title}</h2>
          <p>
            Have a question about your route, dates or accommodation? Our Arusha
            team can help.
          </p>
          <Action href="/inquiry" variant="secondary">
            Ask our team
          </Action>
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
    <Link prefetch={false} className="contact-map" href={maps}>
      <Image
        src={asset("24:328", "imgMiniTanzaniaMap", "svg")}
        alt=""
        width={262}
        height={145}
        unoptimized
      />
      <span>
        We’re here · Arusha <Arrow diagonal />
      </span>
    </Link>
  );
}
