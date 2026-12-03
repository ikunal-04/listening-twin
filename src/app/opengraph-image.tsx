import { ogCard, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Listening Twin: find your Spotify Wrapped 2026 Audio Twin";

export default function Image() {
  return ogCard({
    kicker: "Spotify Wrapped 2026",
    title: "Find your Audio Twin. The real one.",
    lines: ["Type in what your Audio Twin card says", "Match when your twin types in theirs", "Swap handles if you both say yes"],
    foot: "Free, no login · listening-twin.vercel.app",
  });
}
