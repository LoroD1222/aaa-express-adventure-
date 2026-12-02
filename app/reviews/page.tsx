import Image from "next/image";
import Link from "next/link";
import { ReviewList } from "@/components/catalog";
import { Hero, SiteMain } from "@/components/shell";
import { Action, Eyebrow, Promo } from "@/components/ui";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { asset, maps, safariBookings, tripadvisor } from "@/lib/site";
export const metadata = seo(
  "AAA Express Adventure Reviews",
  "Read published traveller accounts of Tanzania safaris and Kilimanjaro treks with AAA Express Adventure, and find our Tripadvisor and SafariBookings profiles.",
  "/reviews",
  asset("95:1007", "imgHeroImage"),
);
export default function ReviewsPage() {
  return (
    <SiteMain>
      <BreadcrumbSchema items={[["Reviews", "/reviews"]]} />
      <Hero
        node="95:1007"
        title="Stories from"
        emphasis="our guests."
        description="Real experiences from travellers who explored Tanzania with AAA Express Adventure."
        crumb="Reviews"
      />
      <section className="section review-summary" data-section="review-summary">
        <div className="wrap split">
          <div className="copy">
            <Eyebrow>Traveller reviews</Eyebrow>
            <h2>130+</h2>
            <p>Published traveller reviews on Tripadvisor</p>
            <Action href={tripadvisor} variant="secondary">
              Read or write a review
            </Action>
          </div>
          <div className="review-platforms">
            {[
              [
                "Tripadvisor",
                "Read our traveller reviews",
                tripadvisor,
                "imgLogoTripadvisor",
              ],
              ["Google", "Find us on Google Maps", maps, "imgLogoGoogle"],
              [
                "SafariBookings",
                "See our operator profile",
                safariBookings,
                "imgLogoSafariBookings",
              ],
            ].map(([name, text, href, img]) => (
              <Link key={name} href={href} className="fact-card">
                <Image
                  src={asset("95:1094", img)}
                  width={32}
                  height={32}
                  alt=""
                />
                <span>
                  <strong>{name}</strong>
                  <small>{text}</small>
                </span>
                <span aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <ReviewList />
      <Promo node="95:1404" title="Your own story" emphasis="starts here." />
    </SiteMain>
  );
}
