"use client";

import { useEffect, useRef, useState } from "react";

export type Song = { title: string; artist: string };
type Hit = Song & { art: string | null };

export function SongPicker({
  value,
  onChange,
  placeholder = "Search a song…",
}: {
  value: Song | null;
  onChange: (s: Song | null) => void;
  placeholder?: string;
}) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const [manual, setManual] = useState(false);
  const [m, setM] = useState<Song>({ title: "", artist: "" });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    clearTimeout(timer.current);
    if (q.trim().length < 2) return;
    timer.current = setTimeout(async () => {
      try {
        const r = await fetch(`/api/songs?q=${encodeURIComponent(q)}`);
        const d = (await r.json()) as { songs: Hit[]; unavailable?: boolean };
        setHits(d.songs);
        setOpen(true);
        if (d.unavailable) setManual(true);
      } catch {
        setManual(true);
      }
    }, 250);
  }, [q]);

  if (value) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-pink/50 bg-ink-2 px-3 py-2.5">
        <span className="truncate">
          <span className="font-semibold">{value.title}</span> <span className="text-muted">— {value.artist}</span>
        </span>
        <button type="button" onClick={() => onChange(null)} className="text-sm text-muted hover:text-cream">
          change
        </button>
      </div>
    );
  }

  if (manual) {
    const commit = (next: Song) => {
      setM(next);
    };
    return (
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <input className="field" placeholder="Song title" value={m.title} onChange={(e) => commit({ ...m, title: e.target.value })} />
          <input className="field" placeholder="Artist" value={m.artist} onChange={(e) => commit({ ...m, artist: e.target.value })} />
        </div>
        <div className="flex gap-3 text-sm">
          <button
            type="button"
            disabled={!m.title.trim() || !m.artist.trim()}
            onClick={() => onChange({ title: m.title.trim(), artist: m.artist.trim() })}
            className="rounded-lg bg-ink-3 px-3 py-1.5 disabled:opacity-40"
          >
            Use this song
          </button>
          <button type="button" onClick={() => setManual(false)} className="text-muted underline">
            back to search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <input
        className="field"
        placeholder={placeholder}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => hits.length && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {open && (
        <ul className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-ink-3 bg-ink-2 shadow-2xl">
          {hits.map((h) => (
            <li key={`${h.title}|${h.artist}`}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange({ title: h.title, artist: h.artist });
                  setQ("");
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-ink-3"
              >
                {h.art ? <img src={h.art} alt="" className="h-9 w-9 rounded" /> : <span className="h-9 w-9 rounded bg-ink-3" />}
                <span className="min-w-0">
                  <span className="block truncate font-medium">{h.title}</span>
                  <span className="block truncate text-sm text-muted">{h.artist}</span>
                </span>
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => { setManual(true); setM({ title: q, artist: "" }); setOpen(false); }}
              className="w-full px-3 py-2 text-left text-sm text-muted hover:bg-ink-3"
            >
              Can&apos;t find it? Type it in →
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
