"use client";

import { useEffect, useId, useRef, useState } from "react";

export type Song = { title: string; artist: string };
type Hit = Song & { art: string | null };

export function SongPicker({ value, onChange, label }: { value: Song | null; onChange: (s: Song | null) => void; label: string }) {
  const id = useId();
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
      <div className="field">
        <span>{label}</span>
        <div className="song__chosen">
          <span><b>{value.title}</b> <span className="muted">, {value.artist}</span></span>
          <button type="button" className="plain-btn" onClick={() => onChange(null)}>Change</button>
        </div>
      </div>
    );
  }

  if (manual) {
    return (
      <div className="field">
        <span>{label}</span>
        <div className="grid2">
          <input aria-label={`${label}: title`} placeholder="Song title" value={m.title} onChange={(e) => setM({ ...m, title: e.target.value })} />
          <input aria-label={`${label}: artist`} placeholder="Artist" value={m.artist} onChange={(e) => setM({ ...m, artist: e.target.value })} />
        </div>
        <div className="btn-row">
          <button type="button" className="btn btn--secondary" disabled={!m.title.trim() || !m.artist.trim()} onClick={() => onChange({ title: m.title.trim(), artist: m.artist.trim() })}>
            Use this song
          </button>
          <button type="button" className="plain-btn" onClick={() => setManual(false)}>Search instead</button>
        </div>
      </div>
    );
  }

  return (
    <div className="field song">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        placeholder="Search a song or artist"
        autoComplete="off"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => hits.length && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {open && (
        <ul className="song__list">
          {hits.map((h) => (
            <li key={`${h.title}|${h.artist}`}>
              <button type="button" className="song__opt" onMouseDown={(e) => e.preventDefault()} onClick={() => { onChange({ title: h.title, artist: h.artist }); setQ(""); setOpen(false); }}>
                {h.art ? <img src={h.art} alt="" /> : <span className="ph" />}
                <span>{h.title}<small>{h.artist}</small></span>
              </button>
            </li>
          ))}
          <li>
            <button type="button" className="song__opt" onMouseDown={(e) => e.preventDefault()} onClick={() => { setManual(true); setM({ title: q, artist: "" }); setOpen(false); }}>
              <span className="muted">Not listed? Type the title and artist</span>
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
