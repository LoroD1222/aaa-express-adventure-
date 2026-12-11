import Link from "next/link";
import { Brand, Navigation } from "./navigation";
import { ContactMap, Eyebrow, Photo } from "./ui";
import {
  address,
  asset,
  company,
  email,
  maps,
  mobile,
  office,
  origin,
  tato,
  whatsapp,
} from "@/lib/site";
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
  imageAlt = "",
  imageSizes = "100vw",
  imageQuality,
  eyebrow,
  pretitle,
  badge,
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
  imageAlt?: string;
  imageSizes?: string;
  imageQuality?: 75 | 85;
  eyebrow?: string;
  pretitle?: ReactNode;
  badge?: ReactNode;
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
            alt={imageAlt}
            sizes={imageSizes}
            quality={imageQuality}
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
        {badge}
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
      ["Join Group", "/join-group"],
    ],
  ],
  [
    "Company",
    [
      ["About us", "/about"],
      ["Travel blog", "/blog"],
      ["Our guides", "/about#guides"],
      ["Reviews", "/reviews"],
      ["FAQs", "/#faq"],
      ["Partner with us", origin + "/tanzania-tourism-investment-partnership/"],
    ],
  ],
] as const;
const socialProfiles = [
  ["Facebook", "https://www.facebook.com/AaaExpressAdventureLtd"],
  ["Instagram", "https://www.instagram.com/aaaexpressadventureltd/"],
  [
    "LinkedIn",
    "https://www.linkedin.com/company/aaa-express-adventure-ltd/posts/?feedView=all",
  ],
] as const;

export function Footer() {
  return (
    <footer className="footer-shell" data-section="footer">
      <div className="footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand footer />
            <p>
              Indigenous tour operator in Arusha.
              <br />
              Travel deep. Experience more.
            </p>
            <address
              className="footer-contact"
              aria-label="Contact AAA Express Adventure"
            >
              <a href={whatsapp()} target="_blank" rel="noopener noreferrer">
                <span className="footer-contact-icon footer-whatsapp">
                  <img src={asset("96:1284", "whatsapp", "svg")} alt="" />
                </span>
                <span className="footer-contact-label">WhatsApp</span>
                <span>{mobile}</span>
              </a>
              <a href={"tel:" + office.replace(/\s/g, "")}>
                <span className="footer-contact-icon">
                  <img src={asset("96:1284", "phone", "svg")} alt="" />
                </span>
                <span className="footer-contact-label">Office</span>
                <span>{office}</span>
              </a>
              <a
                href={maps}
                target="_blank"
                rel="noopener noreferrer"
                title={address}
              >
                <span className="footer-contact-icon">
                  <img src={asset("96:1284", "pin", "svg")} alt="" />
                </span>
                <span className="footer-contact-label">Visit</span>
                <span>KKKT Building, Suite 4, India Street, Arusha</span>
              </a>
            </address>
          </div>
          <nav className="footer-links" aria-label="Footer">
            {columns.map(([title, links]) => (
              <div key={title}>
                <h2>{title}</h2>
                {links.map(([label, href]) =>
                  href.startsWith("/") ? (
                    <Link prefetch={false} key={href} href={href}>
                      {label}
                    </Link>
                  ) : (
                    <a
                      key={href}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {label}
                    </a>
                  ),
                )}
              </div>
            ))}
          </nav>
          <ContactMap />
        </div>
        <div className="footer-bottom">
          <div className="footer-legal">
            <div className="footer-copyright">
              <p>© {new Date().getUTCFullYear()} {company}</p>
              <a
                className="footer-credit"
                href="https://www.safaridigital.co.tz/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Website by Safari Digital"
              >
                <span>Website by</span>
                <img src="/safari-digital-elephant.svg" alt="" width={317} height={248} />
              </a>
            </div>
            <p>
              <a href={tato} target="_blank" rel="noopener noreferrer">
                Member of the Tanzania Association of Tour Operators
              </a>
            </p>
            <div className="footer-utilities">
              <a href={"mailto:" + email} title={email}>
                Email
              </a>
              <Link prefetch={false} href="/privacy">
                Privacy
              </Link>
            </div>
          </div>
          <div className="footer-social">
            {socialProfiles.map(([label, href]) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            ))}
            <a className="footer-top" href="#main" aria-label="Back to top">
              <img src={asset("96:1284", "up", "svg")} alt="" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
export function SiteMain({ children, className, header }: {
  children: ReactNode;
  className?: string;
  header?: ReactNode;
}) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {header}
      <main id="main" tabIndex={-1} className={className}>
        {children}
      </main>
      <Footer />
    </>
  );
}
