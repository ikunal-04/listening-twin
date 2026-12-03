import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // One address for search engines and shared links: www and the old vercel.app host move to the apex.
  async redirects() {
    return ["www.twin-unwrapped.live", "listening-twin.vercel.app"].map((value) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value }],
      destination: "https://twin-unwrapped.live/:path*",
      permanent: true,
    }));
  },
  // The home page is a static page built with the design kit (public/landing.html).
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/landing.html" }], afterFiles: [], fallback: [] };
  },
};

export default nextConfig;
