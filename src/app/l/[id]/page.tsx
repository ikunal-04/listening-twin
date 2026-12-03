import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getById } from "@/lib/entries";
import { countryName } from "@/lib/countries";

export const instant = false;

export async function generateMetadata({ params }: PageProps<"/l/[id]">): Promise<Metadata> {
  const e = await getById((await params).id);
  if (!e) return {};
  const title = `Looking for my Wrapped Audio Twin: a ${e.twinSign} in ${countryName(e.twinCountry)}`;
  return { title: { absolute: title }, description: `Their top song is ${e.twinTopLabel}. Is this you?`, twitter: { card: "summary_large_image" }, robots: { index: false, follow: true } };
}

export default async function Looking({ params }: PageProps<"/l/[id]">) {
  const e = await getById((await params).id);
  if (!e) notFound();
  return (
    <div className="app-wrap">
      <div className="app-head">
        <p className="kicker">Looking for my Wrapped Audio Twin</p>
        <h1>A {e.twinSign} in {e.twinRegion ? `${e.twinRegion}, ` : ""}{countryName(e.twinCountry)}</h1>
        <p>Someone’s Wrapped 2026 matched them with this listener. If it describes you, type in your own card and see if the two match.</p>
      </div>
      <div className="twin">
        <p className="twin__meta">Their top song: <b>{e.twinTopLabel}</b></p>
        <ul className="songs">
          {e.shared.map((s) => <li key={s.key}><span>{s.label}</span><em>{s.plays ? `+${s.plays} plays` : "both"}</em></li>)}
        </ul>
      </div>
      <a className="btn btn--primary btn-block" href="/find">Check if it is me</a>
    </div>
  );
}
