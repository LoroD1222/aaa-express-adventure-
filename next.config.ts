import type { NextConfig } from "next";
import { legacyRedirects } from "./lib/legacy";

const sanityProject = process.env.SANITY_PROJECT_ID;
const sanityDataset = process.env.SANITY_DATASET || "production";
const config: NextConfig = {
  poweredByHeader: false,
  images: {
    qualities: [75, 85],
    formats: ["image/webp"],
    remotePatterns: sanityProject ? [new URL(`https://cdn.sanity.io/images/${sanityProject}/${sanityDataset}/**`)] : [],
  },
  async redirects() {
    return Object.entries(legacyRedirects).map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
  },
};
export default config;
