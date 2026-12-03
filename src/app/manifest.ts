import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Listening Twin: Spotify Wrapped Audio Twin finder",
    short_name: "Listening Twin",
    description: "Find your Spotify Wrapped 2026 Audio Twin: type in your card and match when your twin does too.",
    start_url: "/",
    display: "standalone",
    background_color: "#0d0b12",
    theme_color: "#0d0b12",
    icons: [
      { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
