"use client";

import { useActionState, useState } from "react";
import { submitEntry, type FormState } from "@/app/actions";
import { SIGNS } from "@/lib/match";
import { SongPicker, type Song } from "./SongPicker";

type Shared = { song: Song | null; plays: string };

function Section({ n, title, hint, children }: { n: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-2xl border border-ink-3 bg-ink/60 p-5">
      <div>
        <p className="font-display text-xs font-extrabold uppercase tracking-widest text-pink">{n}</p>
        <h2 className="font-display text-xl font-extrabold">{title}</h2>
        {hint && <p className="text-sm text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Label({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm text-muted">{text}</span>
      {children}
    </label>
  );
}

function SignSelect({ name }: { name: string }) {
  return (
    <select name={name} className="field" required defaultValue="">
      <option value="" disabled>Star sign</option>
      {SIGNS.map((s) => <option key={s}>{s}</option>)}
    </select>
  );
}

function CountrySelect({ name, countries }: { name: string; countries: { code: string; name: string }[] }) {
  return (
    <select name={name} className="field" required defaultValue="">
      <option value="" disabled>Country</option>
      {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
    </select>
  );
}

export function EntryForm({ countries }: { countries: { code: string; name: string }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitEntry, { error: null });
  const [top, setTop] = useState<Song | null>(null);
  const [twinTop, setTwinTop] = useState<Song | null>(null);
  const [shared, setShared] = useState<Shared[]>([{ song: null, plays: "" }]);
  const [adult, setAdult] = useState(false);

  const setRow = (i: number, patch: Partial<Shared>) =>
    setShared((rows) => rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="top" value={top ? JSON.stringify(top) : ""} />
      <input type="hidden" name="twinTop" value={twinTop ? JSON.stringify(twinTop) : ""} />
      <input
        type="hidden"
        name="shared"
        value={JSON.stringify(shared.filter((r) => r.song).map((r) => ({ ...r.song, plays: r.plays })))}
      />

      <Section n="01" title="You" hint="So your twin's card can point to you.">
        <div className="grid grid-cols-2 gap-3">
          <Label text="Your star sign"><SignSelect name="sign" /></Label>
          <Label text="Your country"><CountrySelect name="country" countries={countries} /></Label>
        </div>
        <Label text="City / state (optional)"><input name="region" className="field" placeholder="e.g. Delhi" /></Label>
        <div className="space-y-1.5">
          <span className="text-sm text-muted">Your #1 song of the year</span>
          <SongPicker value={top} onChange={setTop} />
        </div>
      </Section>

      <Section n="02" title="Your twin" hint="Copy exactly what your Wrapped twin card says.">
        <div className="grid grid-cols-2 gap-3">
          <Label text="Their star sign"><SignSelect name="twinSign" /></Label>
          <Label text="Their country"><CountrySelect name="twinCountry" countries={countries} /></Label>
        </div>
        <Label text="Their city / state, if shown (optional)"><input name="twinRegion" className="field" /></Label>
        <div className="space-y-1.5">
          <span className="text-sm text-muted">Their top song</span>
          <SongPicker value={twinTop} onChange={setTwinTop} />
        </div>
        <div className="space-y-2">
          <span className="text-sm text-muted">Songs you both play (up to 5)</span>
          {shared.map((r, i) => (
            <div key={i} className="flex items-start gap-2">
              <div className="min-w-0 flex-1"><SongPicker value={r.song} onChange={(song) => setRow(i, { song })} /></div>
              <input
                inputMode="numeric"
                className="field !w-24"
                placeholder="× plays"
                value={r.plays}
                onChange={(e) => setRow(i, { plays: e.target.value.replace(/\D/g, "") })}
              />
              {shared.length > 1 && (
                <button type="button" onClick={() => setShared((rows) => rows.filter((_, j) => j !== i))} className="px-1 pt-3 text-muted" aria-label="Remove">
                  ✕
                </button>
              )}
            </div>
          ))}
          {shared.length < 5 && (
            <button type="button" onClick={() => setShared((rows) => [...rows, { song: null, plays: "" }])} className="text-sm text-pink">
              + add another
            </button>
          )}
        </div>
      </Section>

      <Section n="03" title="If you find each other" hint="Your handle is only shown if you both press Reveal.">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isAdult" checked={adult} onChange={(e) => setAdult(e.target.checked)} className="accent-pink" />
          <span>I&apos;m 18 or older</span>
        </label>
        {adult ? (
          <div className="grid grid-cols-[8rem_1fr] gap-2">
            <select name="handlePlatform" className="field">
              <option value="twitter">X / Twitter</option>
              <option value="instagram">Instagram</option>
            </select>
            <input name="handle" className="field" placeholder="@yourhandle" required />
          </div>
        ) : (
          <p className="text-sm text-muted">Under 18? You still get your twin score — swapping handles is 18+ only.</p>
        )}
        <label className="flex items-start gap-2 text-sm text-muted">
          <input type="checkbox" name="consent" required className="mt-1 accent-pink" />
          <span>I agree to my answers being used to match me. Nothing is public; I can delete it anytime.</span>
        </label>
      </Section>

      {state.error && <p className="rounded-xl bg-pink/15 px-4 py-3 text-pink">{state.error}</p>}
      <button
        disabled={pending}
        className="w-full rounded-2xl bg-pink px-6 py-4 font-display text-lg font-extrabold text-ink transition hover:brightness-110 disabled:opacity-60"
      >
        {pending ? "Looking…" : "Find my twin"}
      </button>
    </form>
  );
}
