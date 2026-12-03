import { getById } from "@/lib/entries";
import { countryName } from "@/lib/countries";
import { ogCard, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Looking for my Wrapped listening twin";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const e = await getById((await params).id);
  if (!e) return ogCard({ kicker: "Listening twin", title: "Find the stranger from your Wrapped", lines: [] });
  return ogCard({
    kicker: "Looking for my Wrapped Audio Twin",
    title: `A ${e.twinSign} in ${countryName(e.twinCountry)}. Top song: ${e.twinTopLabel}`,
    lines: e.shared.map((s) => `${s.label}${s.plays ? ` ×${s.plays}` : ""}`),
    cache: true,
  });
}
