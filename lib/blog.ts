import { searchProjection } from "./editorial-model";
import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { z } from "zod";
import archive from "./blog-archive.json";
import { blogPost, blogSummary, type BlogPost, type BlogSummary } from "./blog-model";
import { queryPublishedSanity } from "./sanity-query";

const originals = blogPost.array().parse(archive);
const imageFields = '_type, _key, alt, caption, "bundledPath": coalesce(image.asset->url, bundledPath)';
const summaryFields = `_id, title, slug, author, publishedAt, "modifiedAt": coalesce(modifiedAt, _updatedAt), description, ${searchProjection}, cover{${imageFields}}`;
const bodyFields = `body[]{..., _type == "tripImage" => {${imageFields}}}`;
const imported = 'defined(*[_id == "aaaBlogImport-wordpress-v1"][0]._id)';

async function read(query: string, params: Record<string, string>) {
  await connection();
  const project = process.env.SANITY_PROJECT_ID;
  if (!project) return null;
  try {
    const data = await queryPublishedSanity(project, query, params);
    return z.object({result: z.object({ imported: z.boolean(), records: z.array(z.unknown()) })}).parse(data).result;
  } catch (error) {
    console.error("Unable to read the blog from Sanity", error);
    return null;
  }
}

export const getBlogPosts = cache(async (): Promise<BlogSummary[]> => {
  const data = await read(`{"imported": ${imported}, "records": *[_type == "aaaBlogPost"]{${summaryFields}}}`, {});
  const posts = new Map((data?.imported ? [] : originals).map(post => [post._id, blogSummary.parse(post)]));
  for (const item of data?.records ?? []) {
    const record = blogSummary.safeParse(item);
    if (record.success) posts.set(record.data._id, record.data);
  }
  return [...posts.values()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
});

export const getBlogPost = cache(async (slug: string): Promise<BlogPost | undefined> => {
  const original = originals.find(post => post.slug.current === slug);
  const data = await read(`{"imported": ${imported}, "records": *[_type == "aaaBlogPost" && (slug.current == $slug || _id == $originalId)]{${summaryFields}, ${bodyFields}}}`, { slug, originalId: original?._id ?? "" });
  for (const item of data?.records ?? []) {
    const record = blogPost.safeParse(item);
    if (record.success && record.data.slug.current === slug) return record.data;
  }
  if (!data?.imported && !data?.records.length) return original;
});

export function publicationDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Dar_es_Salaam" }).format(new Date(value));
}
