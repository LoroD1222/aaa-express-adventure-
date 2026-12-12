import { searchProjection } from "./editorial-model";
import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { z } from "zod";
import { blogPost, blogSummary, type BlogPost, type BlogSummary } from "./blog-model";
import { queryPublishedSanity } from "./sanity-query";

const imageFields = '_type, _key, alt, caption, "bundledPath": coalesce(image.asset->url, bundledPath)';
const summaryFields = `_id, title, slug, author, publishedAt, "modifiedAt": coalesce(modifiedAt, _updatedAt), description, ${searchProjection}, cover{${imageFields}}`;
const bodyFields = `body[]{..., _type == "tripImage" => {${imageFields}}}`;

async function readPosts<T>(query: string, params: Record<string, string>, schema: z.ZodType<T>): Promise<T[]> {
  await connection();
  const projectId = process.env.SANITY_PROJECT_ID;
  if (!projectId) return [];

  const data = await queryPublishedSanity(projectId, query, params);
  const { result } = z.object({ result: z.array(z.unknown()) }).parse(data);
  return result.flatMap(item => {
    const record = schema.safeParse(item);
    if (record.success) return [record.data];
    console.error("Invalid published blog article:", record.error.issues.map(issue => issue.path.join(".")));
    return [];
  });
}

export const getBlogPosts = cache(async (): Promise<BlogSummary[]> => {
  return readPosts(
    `*[_type == "aaaBlogPost"] | order(publishedAt desc, _id asc){${summaryFields}}`,
    {}, blogSummary,
  );
});

export const getBlogPost = cache(async (slug: string): Promise<BlogPost | undefined> => {
  const [post] = await readPosts(
    `*[_type == "aaaBlogPost" && slug.current == $slug]{${summaryFields}, ${bodyFields}}`,
    { slug }, blogPost,
  );
  return post;
});

export function publicationDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Dar_es_Salaam" }).format(new Date(value));
}
