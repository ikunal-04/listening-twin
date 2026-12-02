import { NextResponse } from "next/server";

type ITunesTrack = { trackName?: string; artistName?: string; artworkUrl60?: string };

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 80) ?? "";
  if (q.length < 2) return NextResponse.json({ songs: [] });
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?${new URLSearchParams({ term: q, entity: "song", limit: "8" })}`,
      { signal: AbortSignal.timeout(2500) },
    );
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as { results: ITunesTrack[] };
    const seen = new Set<string>();
    const songs = data.results
      .filter((t) => t.trackName && t.artistName)
      .map((t) => ({ title: t.trackName!, artist: t.artistName!, art: t.artworkUrl60 ?? null }))
      .filter((s) => {
        const k = `${s.title}|${s.artist}`.toLowerCase();
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    return NextResponse.json(
      { songs },
      { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400" } },
    );
  } catch {
    return NextResponse.json({ songs: [], unavailable: true }, { status: 200 });
  }
}
