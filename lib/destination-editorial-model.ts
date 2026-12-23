import { z } from "zod";
import { blogImage, blogSlug, editorialBody } from "./blog-model";
import { searchFields } from "./editorial-model";

export const destinationGuideDestinations = [
  "ngorongoro", "lake-manyara", "arusha-national-park", "mikumi", "nyerere", "zanzibar", "kilimanjaro", "serengeti", "tarangire",
] as const;

export const internalPath = /^\/(?!\/)[a-z0-9][a-z0-9/#-]*$/;
export const destinationEditorial = searchFields.extend({
  _id: z.string(),
  destination: z.enum(destinationGuideDestinations),
  slug: z.union([z.literal(""), z.string().regex(blogSlug)]),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  body: editorialBody,
  cover: blogImage.nullish(),
  nearby: z.array(z.object({
    href: z.string().regex(internalPath),
    label: z.string().trim().min(1),
  })).nullish(),
  sightDetails: z.array(z.object({
    title: z.string().trim().min(1).max(65),
    description: z.string().trim().min(1).max(250),
  })).max(3).nullish(),
  packageSlugs: z.array(z.string().regex(blogSlug)).nullish(),
  modifiedAt: z.iso.datetime().nullish(),
});

export type DestinationEditorial = z.infer<typeof destinationEditorial>;

export function destinationGuidePath(destination: string, slug = "") {
  return "/destinations/" + destination + (slug ? "/" + slug : "");
}
