import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Keep films and pictures in the visitor's browser. When a file in /media changes, give it a new name.
  headers: async () => [
    { source: "/media/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
  ],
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
