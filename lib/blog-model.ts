import { searchFields } from "./editorial-model";
import { z } from "zod";

export const blogSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const text = z.string().trim().min(1);
const imagePath = z.string().regex(/^(?:\/(?!\/)[\w/-]+\.[\w]+|https:\/\/cdn\.sanity\.io\/images\/[\w/-]+\.[\w]+)$/);
export const blogImage = z.object({
  _type: z.literal("tripImage"),
  bundledPath: imagePath,
  alt: text,
  caption: z.string().nullish(),
});
export const blogTable = z.object({
  _type: z.literal("blogTable"),
  rows: z.array(z.object({ _key: text, cells: z.array(z.string()).min(1) })).min(1),
});
const paragraph = z.object({
  _type: z.literal("block"),
  style: z.enum(["normal", "h2", "h3", "h4", "blockquote"]).optional(),
  children: z.array(z.object({ _type: z.literal("span"), _key: text, text: z.string(), marks: z.array(z.string()).optional() })),
  markDefs: z.array(z.object({ _type: z.literal("link"), _key: text, href: text })).optional(),
  listItem: z.enum(["bullet", "number"]).optional(),
  level: z.number().optional(),
});
export const blogSummary = searchFields.extend({
  _id: text,
  slug: z.object({ current: z.string().regex(blogSlug) }),
  title: text,
  author: text,
  publishedAt: z.iso.datetime(),
  modifiedAt: z.iso.datetime().nullish(),
  description: text,
  cover: blogImage,
});
export const editorialBody = z.array(
  z.discriminatedUnion("_type", [paragraph, blogTable, blogImage]).and(z.object({ _key: text })),
).min(1);
export const blogPost = blogSummary.extend({
  body: editorialBody,
});
export type BlogSummary = z.infer<typeof blogSummary>;
export type BlogPost = z.infer<typeof blogPost>;
