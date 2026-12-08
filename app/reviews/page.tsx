import Image from "next/image";
import Link from "next/link";
import { ReviewDirectory } from "@/components/review-directory";
import { Hero, SiteMain } from "@/components/shell";
import { Action, Promo } from "@/components/ui";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { writeTripadvisorReview } from "@/lib/reviews";
import { asset, maps, safariBookings, tripadvisor, tripadvisorReviewCount } from "@/lib/site";
import "./reviews.css";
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
      <section className="review-summary" data-section="review-summary" aria-labelledby="review-count">
        <div className="wrap review-summary-layout">
          <div>
            <div className="review-rating-card">
              <Image src={asset("95:1094", "imgLogoTripadvisor")} width={72} height={72} alt="" />
              <div>
                <h2 id="review-count">{tripadvisorReviewCount} <span className="sr-only">traveller reviews on Tripadvisor</span></h2>
                <p>traveller reviews on Tripadvisor</p>
              </div>
            </div>
            <div className="actions review-summary-actions">
              <Action href={tripadvisor}>Read on Tripadvisor</Action>
              <Link prefetch={false} href={writeTripadvisorReview} className="action secondary">
                <img src={asset("95:1094", "write-review", "svg")} alt="" />
                Write a review
              </Link>
            </div>
          </div>
          <div className="review-platforms">
            {[
              [
                "Tripadvisor",
                "Read our traveller reviews",
                tripadvisor,
                "imgLogoTripadvisor",
              ],
              ["Google", "Reviews on Google Maps", maps, "imgLogoGoogle"],
              [
                "SafariBookings",
                "Our verified operator profile",
                safariBookings,
                "imgLogoSafariBookings",
              ],
            ].map(([name, text, href, img]) => (
              <Link key={name} href={href} prefetch={false} className="review-platform">
                <Image
                  src={asset("95:1094", img)}
                  width={36}
                  height={36}
                  alt=""
                  className="review-platform-logo"
                />
                <span>
                  <strong>{name}</strong>
                  <small>{text}</small>
                </span>
                <img src={asset("95:1094", "platform-arrow", "svg")} alt="" />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <ReviewDirectory />
      <Promo
        node="95:1404"
        layout="planning"
        title="Your own story"
        emphasis="starts here."
        text="Watch the herds cross the Mara River, track big cats at sunrise and create memories in one of Africa’s greatest wildernesses."
      />
    </SiteMain>
  );
}
