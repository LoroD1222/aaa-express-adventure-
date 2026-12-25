import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { WhatsAppWidget } from "@/components/whatsapp-widget";
import {
  origin,
  company,
  email,
  mobile,
  logo,
  tato,
  tripadvisor,
} from "@/lib/site";
import { JsonLd } from "@/lib/seo";
import "./globals.css";
import "./catalog-cards.css";
import "./planning-promo.css";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: {
    default: "Tanzania Safari Tours | AAA Express Adventure",
    template: "%s | AAA Express Adventure",
  },
  description:
    "Plan Tanzania wildlife safaris, Kilimanjaro treks and Zanzibar holidays with AAA Express Adventure, a local tour operator based in Arusha.",
  applicationName: "AAA Express Adventure",
  icons: { icon: logo },
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/fraunces-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/inter-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        {children}
        <Analytics />
        <WhatsAppWidget />
        <JsonLd
          value={{
            "@context": "https://schema.org",
            "@type": "TravelAgency",
            "@id": origin + "/#agency",
            name: company,
            url: origin,
            logo: origin + logo,
            email,
            telephone: mobile,
            address: {
              "@type": "PostalAddress",
              streetAddress:
                "KKKT Building, Ground Floor, Suite 4, India Street",
              addressLocality: "Arusha",
              postalCode: "23101",
              addressCountry: "TZ",
            },
            sameAs: [tato, tripadvisor],
          }}
        />
      </body>
    </html>
  );
}
