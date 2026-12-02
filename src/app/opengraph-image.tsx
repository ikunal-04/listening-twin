import { ogCard, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Listening Twin";

export default function Image() {
  return ogCard({
    kicker: "Listening twin",
    title: "Your Wrapped says someone plays your songs. Find them.",
    lines: [],
  });
}
