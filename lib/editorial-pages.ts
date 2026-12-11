import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { z } from "zod";
import { editorialPhoto, photoProjection, searchFields, searchProjection } from "./editorial-model";
import { queryPublishedSanity } from "./sanity-query";

const field = z.string().trim().nullish();
const page = searchFields.extend({
  heading: field, emphasis: field, intro: field, eyebrow: field, packageHeading: field,
  cover: editorialPhoto.nullish().catch(null),
  packageSlugs: z.array(z.string().nullable()).nullish(),
});

export const getEditorialPage = cache(async (id: "aaaJoinGroupPage" | "aaaBlogPage") => {
  await connection();
  const project = process.env.SANITY_PROJECT_ID;
  if (!project) return null;
  try {
    const query = `*[_id == $id && _type == $id][0]{
      heading, emphasis, intro, eyebrow, packageHeading, cover${photoProjection},
      "packageSlugs": packages[]->slug.current, ${searchProjection}
    }`;
    const result = await queryPublishedSanity(project, query, { id });
    return z.object({ result: page.nullable() }).parse(result).result;
  } catch (error) {
    console.error("Unable to read page settings for " + id, error);
    return null;
  }
});
