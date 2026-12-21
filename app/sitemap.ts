import { getBlogPosts } from "@/lib/blog";
import { getDestinationEditorial } from "@/lib/destination-editorial";
import { destinationGuidePath } from "@/lib/destination-editorial-model";
import type { MetadataRoute } from "next";
import { allRoutes } from "@/lib/routes";
import { origin, tripPath } from "@/lib/site";
import { getTripContent } from "@/lib/trip-content";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ trips }, posts, guides] = await Promise.all([getTripContent(), getBlogPosts(), getDestinationEditorial()]);
  const paths = [...allRoutes.filter(path => !path.startsWith("/safaris/")), ...trips.map(tripPath)];
  const pages = paths.map(path => ({ url: origin + path }));
  return [
    ...pages,
    ...posts.map(post => ({ url: origin + "/blog/" + post.slug.current, lastModified: post.modifiedAt ?? post.publishedAt })),
    ...guides.filter(guide => guide.slug).map(guide => ({
      url: origin + destinationGuidePath(guide.destination, guide.slug),
      lastModified: guide.modifiedAt ?? undefined,
    })),
  ];
}
