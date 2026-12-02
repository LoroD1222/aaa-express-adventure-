import Link from "next/link";
import { Brand, Navigation } from "./navigation";
import { ContactMap, Eyebrow, Photo, Action } from "./ui";
import { asset, mobile, office, address, email, whatsapp } from "@/lib/site";
import type { ReactNode } from "react";

export function Hero({
  node,
  title,
  emphasis,
  description,
  crumb,
  parent,
  size = "standard",
  image,
  eyebrow,
  pretitle,
  children,
}: {
  node: string;
  title: string;
  emphasis?: string;
  description: string;
  crumb: string;
  parent?: [string, string];
  size?: string;
  image?: string;
  eyebrow?: string;
  pretitle?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section
      className={"page-hero " + size}
      data-section="hero"
      data-hero={node.replace(":", "-")}
    >
      <div className="hero-frame">
        <div className="page-hero-media">
          <Photo
            src={image || asset(node, "imgHeroImage")}
            alt=""
            sizes="100vw"
            eager
          />
        </div>
        <div className="shade" />
        <Navigation />
        <div className="wrap page-hero-copy">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link prefetch={false} href="/">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            {parent && (
              <>
                <Link prefetch={false} href={parent[1]}>
                  {parent[0]}
                </Link>
                <span aria-hidden="true">/</span>
              </>
            )}
            <span aria-current="page">{crumb}</span>
          </nav>
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          {pretitle}
          <h1>
            {title}
            {emphasis && (
              <>
                {" "}
                <em>{emphasis}</em>
              </>
            )}
          </h1>
          <p>{description}</p>
          {children}
        </div>
      </div>
    </section>
  );
}

const columns = [
  [
    "Safaris",
    [
      ["Northern circuit", "/safaris?type=Northern%20circuit"],
      ["Southern circuit", "/safaris?type=Southern%20circuit"],
      ["Kilimanjaro routes", "/kilimanjaro"],
      ["Beach holidays", "/destinations/zanzibar"],
      ["Day trips", "/day-trips"],
    ],
  ],
  [
    "Company",
    [
      ["About us", "/about"],
      ["Our guides", "/about#guides"],
      ["Reviews", "/reviews"],
      ["FAQs", "/safaris/northern-serengeti-river-crossing-safari#faq"],
      ["Partner with us", "mailto:" + email],
    ],
  ],
] as const;
export function Footer() {
  return (
    <footer className="footer-shell" data-section="footer">
      <div className="footer">
        <div className="wrap footer-grid">
          <div className="footer-brand">
            <Brand />
            <p>
              Indigenous tour operator in Arusha.
              <br />
              Travel deep. Experience more.
            </p>
            <address
              className="footer-contact"
              aria-label="Contact AAA Express Adventure"
            >
              <Link prefetch={false} href={whatsapp()}>
                <strong>WhatsApp</strong> {mobile}
              </Link>
              <a href="tel:+255272545823">
                <strong>Office</strong> {office}
              </a>
              <a href={"mailto:" + email}>{email}</a>
              <p>
                <strong>Visit</strong> {address}
              </p>
            </address>
          </div>
          <div className="footer-links">
            {columns.map(([title, links]) => (
              <div key={title}>
                <h2>{title}</h2>
                {links.map(([label, href]) => (
                  <Link prefetch={false} key={href} href={href}>
                    {label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <ContactMap />
        </div>
        <div className="wrap footer-bottom">
          <span>© {new Date().getUTCFullYear()} AAA Express Adventure Ltd</span>
          <span>Arusha, Tanzania</span>
          <div className="footer-social">
            <Link
              prefetch={false}
              href="https://www.facebook.com/AaaExpressAdventureLtd"
            >
              Facebook
            </Link>
            <Link
              prefetch={false}
              href="https://www.instagram.com/aaaexpressadventureltd/"
            >
              Instagram
            </Link>
            <Link
              prefetch={false}
              href="https://www.linkedin.com/company/aaa-express-adventure-ltd/"
            >
              LinkedIn
            </Link>
            <Link prefetch={false} href="/privacy">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
export function SiteMain({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
