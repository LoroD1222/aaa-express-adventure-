import type { TravelGuideLink } from "./travel-guide-links";

const siteOrigin = "https://www.aaaexpressadventure.com";
const siteHosts = new Set([
  "www.aaaexpressadventure.com", "aaaexpressadventure.com", "aaa-express-adventure.vercel.app",
]);
const previewHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function itineraryLinkPath(value: string) {
  const input = value.trim();
  if (!/^(?:\/(?!\/)|https?:\/\/)/i.test(input) || /[\s\\]/.test(input)) return null;

  try {
    const url = new URL(input, siteOrigin);
    const isSite = siteHosts.has(url.hostname) && !url.port;
    const isPreview = previewHosts.has(url.hostname);
    if ((!isSite && !isPreview) || url.username || url.password) return null;

    const pathname = url.pathname.replace(/\/+$/, "") || "/";
    if (!/^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(pathname) || pathname.includes("//")) return null;
    return pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

export function uniqueItineraryLinks(links: readonly TravelGuideLink[], currentTrip?: string) {
  const seen = new Set<string>(currentTrip ? [currentTrip] : []);
  return links.filter(({ href }) => {
    if (seen.has(href)) return false;
    seen.add(href);
    return true;
  });
}

export const itineraryLinkFields = `label, "href": select(
  kind == "page" => page,
  kind == "url" => url,
  kind == "document" => target-> {
    "path": select(
      _type == "aaaTrip" && defined(slug.current) => "/safaris/" + slug.current,
      _type == "aaaBlogPost" && defined(slug.current) => "/blog/" + slug.current,
      _type == "aaaDestinationGuide" && defined(destination) =>
        "/destinations/" + destination + select(defined(slug) && slug != "" => "/" + slug, "")
    )
  }.path
)`;
