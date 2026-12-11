import { getBlogPosts } from "@/lib/blog";
import type { MetadataRoute } from "next";
import { allRoutes } from "@/lib/routes";
import { origin } from "@/lib/site";
import { getTripContent } from "@/lib/trip-content";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ bySlug }, posts] = await Promise.all([getTripContent(), getBlogPosts()]);
  const pages = allRoutes
    .filter((path) => !path.startsWith("/safaris/") || bySlug.has(path.slice("/safaris/".length)))
    .map((path) => ({ url: origin + path }));
  return [...pages, ...posts.map(post => ({ url: origin + "/blog/" + post.slug.current, lastModified: post.modifiedAt ?? post.publishedAt }))];
}
