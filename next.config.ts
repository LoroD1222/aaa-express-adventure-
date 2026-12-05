import type { NextConfig } from "next";
import { legacyRedirects } from "./lib/legacy";

const config: NextConfig = {
  poweredByHeader: false,
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    qualities: [75, 85],
  },
  outputFileTracingIncludes: {
    "/api/images": ["./public/**/*.{avif,gif,jpg,jpeg,png,webp}"],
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
