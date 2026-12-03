"use client";

import { useActionState, useState } from "react";
import { submitEntry, type FormState } from "@/app/actions";
import { SIGNS } from "@/lib/match";
import { SongPicker, type Song } from "./SongPicker";

type Shared = { song: Song | null; plays: string };
type Country = { code: string; name: string };

function Select({ id, name, label, options }: { id: string; name: string; label: string; options: { value: string; label: string }[] }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} name={name} required defaultValue="">
        <option value="" disabled>Choose</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export function EntryForm({ countries }: { countries: Country[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitEntry, { error: null });
  const [top, setTop] = useState<Song | null>(null);
  const [twinTop, setTwinTop] = useState<Song | null>(null);
  const [shared, setShared] = useState<Shared[]>([{ song: null, plays: "" }]);
  const [adult, setAdult] = useState(false);
  const signs = SIGNS.map((s) => ({ value: s, label: s }));
  const ctry = countries.map((c) => ({ value: c.code, label: c.name }));
  const setRow = (i: number, patch: Partial<Shared>) => setShared((rows) => rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <form action={action} className="app-wrap" style={{ width: "100%" }}>
      <input type="hidden" name="top" value={top ? JSON.stringify(top) : ""} />
      <input type="hidden" name="twinTop" value={twinTop ? JSON.stringify(twinTop) : ""} />
      <input type="hidden" name="shared" value={JSON.stringify(shared.filter((r) => r.song).map((r) => ({ ...r.song, plays: r.plays })))} />

      <div className="box">
        <div className="box__head">
          <h2>Your Audio Twin, from the Wrapped card</h2>
          <p>Copy it exactly as Wrapped shows it.</p>
        </div>
        <div className="grid2">
          <Select id="twinSign" name="twinSign" label="Their star sign" options={signs} />
          <Select id="twinCountry" name="twinCountry" label="Their country" options={ctry} />
        </div>
        <div className="field">
          <label htmlFor="twinRegion">Their city or state, if shown</label>
          <input id="twinRegion" name="twinRegion" placeholder="Optional" />
        </div>
        <SongPicker label="Their top song" value={twinTop} onChange={setTwinTop} />
        <div className="field" style={{ gap: "var(--s-3)" }}>
          <span>Songs you both play, with the extra plays if Wrapped shows them</span>
          {shared.map((r, i) => (
            <div key={i} className="song__row">
              <SongPicker label={`Shared song ${i + 1}`} value={r.song} onChange={(song) => setRow(i, { song })} />
              <div className="field">
                <label htmlFor={`plays-${i}`}>Plays</label>
                <input id={`plays-${i}`} inputMode="numeric" placeholder="58" value={r.plays} onChange={(e) => setRow(i, { plays: e.target.value.replace(/\D/g, "") })} />
              </div>
              {shared.length > 1 ? (
                <button type="button" className="plain-btn" style={{ marginTop: 26 }} aria-label={`Remove shared song ${i + 1}`} onClick={() => setShared((rows) => rows.filter((_, j) => j !== i))}>✕</button>
              ) : <span />}
            </div>
          ))}
          {shared.length < 5 && (
            <div><button type="button" className="btn btn--secondary" onClick={() => setShared((rows) => [...rows, { song: null, plays: "" }])}>Add a shared song</button></div>
          )}
        </div>
      </div>

      <div className="box">
        <div className="box__head">
          <h2>You</h2>
          <p>So your twin’s card can point back at you.</p>
        </div>
        <div className="grid2">
          <Select id="sign" name="sign" label="Your star sign" options={signs} />
          <Select id="country" name="country" label="Your country" options={ctry} />
        </div>
        <div className="field">
          <label htmlFor="region">Your city or state</label>
          <input id="region" name="region" placeholder="Optional" />
        </div>
        <SongPicker label="Your number one song of the year" value={top} onChange={setTop} />
      </div>

      <div className="box">
        <div className="box__head">
          <h2>If you find each other</h2>
          <p>Your handle stays hidden until both of you press Reveal.</p>
        </div>
        <label className="check"><input type="checkbox" name="isAdult" checked={adult} onChange={(e) => setAdult(e.target.checked)} />I am 18 or older</label>
        {adult ? (
          <div className="grid2">
            <div className="field">
              <label htmlFor="handlePlatform">Where to find you</label>
              <select id="handlePlatform" name="handlePlatform" defaultValue="twitter"><option value="twitter">X</option><option value="instagram">Instagram</option></select>
            </div>
            <div className="field">
              <label htmlFor="handle">Your handle</label>
              <input id="handle" name="handle" placeholder="@yourname" autoComplete="off" required />
            </div>
          </div>
        ) : (
          <p className="hint">Under 18, you still get your match and score. Swapping handles is for 18 and over.</p>
        )}
        <div className="field">
          <label htmlFor="email">Email me when my twin shows up</label>
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="Optional" />
          <p className="hint">We also send your private link, so you never lose your page. Nothing else, and never shown to anyone.</p>
        </div>
        <label className="check hint"><input type="checkbox" name="consent" required />Use my answers to match me. Nothing is public, and I can delete it any time.</label>
      </div>

      {state.error && <p className="err" role="alert">{state.error}</p>}
      <button className="btn btn--primary btn-block" disabled={pending}>{pending ? "Matching…" : "Find my twin"}</button>
    </form>
  );
}
