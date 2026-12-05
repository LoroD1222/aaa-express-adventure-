import type { MetadataRoute } from "next";
import { allRoutes } from "@/lib/routes";
import { origin } from "@/lib/site";
import { getTripContent } from "@/lib/trip-content";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { bySlug } = await getTripContent();
  return allRoutes
    .filter((path) => !path.startsWith("/safaris/") || bySlug.has(path.slice("/safaris/".length)))
    .map((path) => ({ url: origin + path }));
}
