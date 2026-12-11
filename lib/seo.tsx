import type { SearchFields } from "./editorial-model";
import type { Metadata } from "next";
import { asset, company, origin } from "./site";

export function seo(
  title: string,
  description: string,
  path: string,
  image = asset("9:69", "imgHeroImage"),
  imageAlt = "AAA Express Adventure in Tanzania",
  overrides?: SearchFields | null,
): Metadata {
  title = overrides?.seoTitle || title;
  description = overrides?.seoDescription || description;
  image = overrides?.socialImage?.src ?? image;
  imageAlt = overrides?.socialImage?.alt ?? imageAlt;
  return {
    title,
    description,
    alternates: { canonical: origin + path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: company,
      type: "website",
      locale: "en_TZ",
      images: [{ url: image, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image, alt: imageAlt }],
    },
  };
}
export function JsonLd({ value }: { value: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(value).replace(/</g, "\\u003c"),
      }}
    />
  );
}
export function BreadcrumbSchema({ items }: { items: [string, string][] }) {
  return (
    <JsonLd
      value={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [["Home", "/"], ...items].map(([name, href], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item: origin + href,
        })),
      }}
    />
  );
}
