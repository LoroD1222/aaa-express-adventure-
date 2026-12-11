import { z } from "zod";

export const editorialPhoto = z.object({
  src: z.string().regex(/^(?:\/(?!\/)[\w/-]+\.[\w]+|https:\/\/cdn\.sanity\.io\/images\/[\w/-]+\.[\w]+)$/),
  alt: z.string().trim().min(1),
});

export const searchFields = z.object({
  seoTitle: z.string().trim().nullish(),
  seoDescription: z.string().trim().nullish(),
  socialImage: editorialPhoto.nullish().catch(null),
});
export type SearchFields = z.infer<typeof searchFields>;

export const photoProjection = '{"src": coalesce(image.asset->url, bundledPath), alt}';
export const searchProjection = `seoTitle, seoDescription, socialImage${photoProjection}`;

export const groupPageDefaults = {
  heading: "Join a group",
  emphasis: "in Tanzania.",
  intro: "Find a departure that fits your dates. Travel with a small group and a local guiding team from Arusha.",
  cover: {
    src: "/itinerary-photos/legacy/marangu-trekkers.webp",
    alt: "A group of hikers following the rocky trail beneath Mount Kilimanjaro",
  },
  packageHeading: "Safari and trekking packages",
  packageSlugs: ["kilimanjaro-machame", "tarangire-serengeti-ngorongoro", "13-day-tanzania-safari-and-kilimanjaro-climb"],
};

export const blogPageDefaults = { heading: "Tanzania travel blog", eyebrow: "AAA Express Adventure" };
