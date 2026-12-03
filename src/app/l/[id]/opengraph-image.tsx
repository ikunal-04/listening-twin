import { getById, twinLine } from "@/lib/entries";
import { ogCard, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Looking for my Spotify Wrapped Audio Twin";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const e = await getById((await params).id);
  if (!e) return ogCard({ kicker: "Listening Twin", title: "Find the stranger from your Wrapped", lines: [] });
  const line = twinLine(e);
  return ogCard({
    kicker: "Looking for my Wrapped Audio Twin",
    title: line[0].toUpperCase() + line.slice(1),
    lines: [e.twinListens && `Usually listens: ${e.twinListens}`, e.twinJoined && `Joined Spotify: ${e.twinJoined}`].filter((x): x is string => !!x),
    cache: true,
  });
}
