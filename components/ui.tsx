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
          <Icon node="9:705" name="imgGroup3" size={14} /> {trip.days}{" "}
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
          <Icon node="9:705" name="imgGroup4" size={14} /> {trip.budget}
        </span>
        <span>
          <Icon node="9:705" name="imgGroup5" size={14} /> {trip.stay}
        </span>
        <span>
          <Icon node="9:705" name="imgGroup6" size={14} /> {trip.activity}
        </span>
      </p>
      <div className="trip-bottom">
        <span>
          <Icon node="9:705" name="imgIconCheck" size={14} /> Free quote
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
