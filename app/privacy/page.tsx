import { Hero, SiteMain } from "@/components/shell";
import { seo } from "@/lib/seo";
import { email } from "@/lib/site";

export const metadata = seo(
  "Trip Inquiry Privacy",
  "How AAA Express Adventure uses the information you share when requesting a Tanzania trip quote.",
  "/privacy",
);
export default function PrivacyPage() {
  return (
    <SiteMain>
      <Hero
        node="93:938"
        title="Trip inquiry privacy"
        description="How we use the information you share when requesting a trip quote."
        crumb="Privacy"
      />
      <section className="section" data-section="privacy">
        <div className="wrap privacy-copy stack">
          <div>
            <h2>Information you share</h2>
            <p>
              The inquiry form asks for contact details and travel preferences.
              AAA Express Adventure uses those details to respond to your
              request and help plan your trip. Please keep passport numbers and
              payment information out of your inquiry.
            </p>
          </div>
          <div>
            <h2>How inquiries reach our team</h2>
            <p>
              The site uses Resend to deliver inquiry emails. Choosing WhatsApp
              or another external service opens that service directly.
            </p>
          </div>
          <div>
            <h2>Contact us</h2>
            <p>
              For questions about a previous inquiry or the information you
              provided, email <a href={"mailto:" + email}>{email}</a>.
            </p>
          </div>
        </div>
      </section>
    </SiteMain>
  );
}
