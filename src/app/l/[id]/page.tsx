import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getById, twinLine } from "@/lib/entries";

export const instant = false;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export async function generateMetadata({ params }: PageProps<"/l/[id]">): Promise<Metadata> {
  const e = await getById((await params).id);
  if (!e) return {};
  const title = `Looking for my Spotify Wrapped Audio Twin: ${twinLine(e)}`;
  return { title: { absolute: title }, description: "Is this you? Add your Wrapped screenshot and see if you two match.", twitter: { card: "summary_large_image" }, robots: { index: false, follow: true } };
}

export default async function Looking({ params }: PageProps<"/l/[id]">) {
  const e = await getById((await params).id);
  if (!e) notFound();
  return (
    <div className="app-wrap">
      <div className="app-head">
        <p className="kicker">Looking for my Wrapped Audio Twin</p>
        <h1>{cap(twinLine(e))}</h1>
        <p>Someone’s Wrapped 2026 matched them with this listener. If it describes you, add your own Audio Twin screenshot and see if the two cards match.</p>
      </div>
      {(e.twinListens || e.twinJoined) && (
        <div className="twin">
          {e.twinListens && <p className="twin__meta">Usually listens: <b>{e.twinListens}</b></p>}
          {e.twinJoined && <p className="twin__meta">Joined Spotify: <b>{e.twinJoined}</b></p>}
        </div>
      )}
      <a className="btn btn--primary btn-block" href="/find">Is it me? Check in 20 seconds</a>
    </div>
  );
}
