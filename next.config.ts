import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Hide the "N" route indicator shown in `next dev` (it never appears in production).
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
