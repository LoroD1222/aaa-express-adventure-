import type { MetadataRoute } from "next";
import { allRoutes } from "@/lib/routes";
import { origin } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return allRoutes.map((path) => ({ url: origin + path }));
}
