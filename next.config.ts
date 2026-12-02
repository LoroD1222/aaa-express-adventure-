import type { NextConfig } from "next";
import { legacyRedirects } from "./lib/legacy";

const config: NextConfig = {
  poweredByHeader: false,
  images: { qualities: [75, 85], formats: ["image/webp"] },
  async redirects() {
    return Object.entries(legacyRedirects).map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
  },
};
export default config;
