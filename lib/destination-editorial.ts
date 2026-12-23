import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { z } from "zod";
import archive from "./destination-guide-archive.json";
import { destinationEditorial, type DestinationEditorial } from "./destination-editorial-model";
import { searchProjection } from "./editorial-model";
import { queryPublishedSanity } from "./sanity-query";

const fallback = destinationEditorial.array().parse(archive);
const imageFields = '_type, _key, alt, caption, "bundledPath": coalesce(image.asset->url, bundledPath)';
const fields = `_id, destination, "slug": coalesce(slug, ""), title, description,
  ${searchProjection}, cover{${imageFields}}, body[]{..., _type == "tripImage" => {${imageFields}}},
  nearby[]{href,label}, sightDetails[]{title,description},
  "packageSlugs": packages[]->slug.current, "modifiedAt": _updatedAt`;

const getPublishedGuides = cache(async (destination?: string) => {
  const project = process.env.SANITY_PROJECT_ID;
  if (!project) return new Map<string, DestinationEditorial>();
  await connection();

  try {
    const response = await queryPublishedSanity(
      project,
      `*[_type == "aaaDestinationGuide" && _id in $ids]{${fields}}`,
      { ids: fallback.filter(page => !destination || page.destination === destination).map(page => page._id) },
    );
    const { result } = z.object({ result: z.unknown().array() }).parse(response);
    const pages = new Map<string, DestinationEditorial>();
    for (const row of result) {
      const parsed = destinationEditorial.safeParse(row);
      if (parsed.success) pages.set(parsed.data._id, parsed.data);
      else console.error("Invalid published destination guide", parsed.error.issues.map(issue => issue.path.join(".")));
    }
    return pages;
  } catch (error) {
    console.error("Unable to read destination guides from Sanity", error);
    return new Map<string, DestinationEditorial>();
  }
});

export const getDestinationEditorial = cache(async (destination?: string) => {
  const pages = fallback.filter(page => !destination || page.destination === destination);
  if (!pages.length) return pages;
  const published = await getPublishedGuides(destination);
  return pages.map(page => {
    const edit = published.get(page._id);
    if (!edit || edit.destination !== page.destination || edit.slug !== page.slug) return page;
    return {
      ...edit,
      cover: edit.cover ?? page.cover,
      nearby: edit.nearby ?? page.nearby,
    };
  });
});

export const guideStaticParams = () =>
  fallback.filter(page => page.slug).map(({ destination, slug }) => ({ slug: destination, guide: slug }));
