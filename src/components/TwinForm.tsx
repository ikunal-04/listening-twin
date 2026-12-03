"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitEntry, type FormState } from "@/app/actions";
import { parseCard, type TwinCard } from "@/lib/card";
import { SIGNS } from "@/lib/match";

type Country = { code: string; name: string };
type Phase = "pick" | "reading" | "form";
type Card = { [K in keyof TwinCard]: string };

const EMPTY: Card = { city: "", country: "", age: "", sign: "", listens: "", joined: "" };
const toCard = (c: TwinCard): Card => ({
  city: c.city ?? "", country: c.country ?? "", age: c.age ? String(c.age) : "",
  sign: c.sign ?? "", listens: c.listens ?? "", joined: c.joined ?? "",
});

// One reader per visit, started early so it is warm by the time the screenshot is picked.
let progressTo: (p: number) => void = () => {};
let workerP: Promise<import("tesseract.js").Worker> | null = null;
function getWorker() {
  workerP ??= import("tesseract.js").then(({ createWorker }) =>
    createWorker("eng", 1, { logger: (m) => { if (m.status === "recognizing text") progressTo(m.progress); } }),
  );
  workerP.catch(() => { workerP = null; });
  return workerP;
}

/** A full-height phone screenshot: keep the middle, where the card's text is, at most 1080 wide. */
async function prepare(file: File): Promise<File | HTMLCanvasElement> {
  try {
    const img = await createImageBitmap(file);
    const tall = img.height / img.width > 1.7;
    const y0 = tall ? Math.round(img.height * 0.08) : 0;
    const h = tall ? Math.round(img.height * 0.66) : img.height;
    const k = Math.min(1, 1080 / img.width);
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k);
    c.height = Math.round(h * k);
    c.getContext("2d")!.drawImage(img, 0, y0, img.width, h, 0, 0, c.width, c.height);
    return c;
  } catch {
    return file;
  }
}

/** Reads the screenshot on the device: the image is never uploaded. */
async function readScreenshot(file: File, onProgress: (p: number) => void): Promise<TwinCard> {
  progressTo = onProgress;
  const [worker, image] = await Promise.all([getWorker(), prepare(file)]);
  const { data } = await worker.recognize(image);
  let card = parseCard(data.text);
  // Missed on the crop? Try the whole picture once.
  if (!card.sign && !card.age && image !== file) card = parseCard((await worker.recognize(file)).data.text);
  return card;
}

/**
 * The card's big text on top, the real select invisible underneath. The native picker then opens
 * at a normal size (desktop menus copy the select's font) and stays the native wheel on phones.
 */
function Big({ text, placeholder, children }: { text: string; placeholder: string; children: React.ReactNode }) {
  return (
    <span className="big">
      <span className={`big__face${text ? "" : " big__face--empty"}`} aria-hidden="true">{text || placeholder}</span>
      {children}
    </span>
  );
}

function Sign({ name, value, onChange, id }: { name: string; value: string; onChange: (v: string) => void; id: string }) {
  return (
    <select id={id} name={name} required value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="" disabled>Choose</option>
      {SIGNS.map((s) => <option key={s} value={s}>{s}</option>)}
    </select>
  );
}

function CountrySelect({ name, value, onChange, id, countries }: { name: string; value: string; onChange: (v: string) => void; id: string; countries: Country[] }) {
  return (
    <select id={id} name={name} required value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="" disabled>Country</option>
      {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
    </select>
  );
}

export function TwinForm({ countries }: { countries: Country[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitEntry, { error: null });
  const [phase, setPhase] = useState<Phase>("pick");
  const [progress, setProgress] = useState(0);
  const [shot, setShot] = useState<string | null>(null);
  const [readErr, setReadErr] = useState<string | null>(null);
  const [card, setCard] = useState<Card>(EMPTY);
  const [me, setMe] = useState({ age: "", sign: "", city: "", country: "" });
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const setC = (k: keyof Card) => (v: string) => setCard((c) => ({ ...c, [k]: v }));
  const setM = (k: keyof typeof me) => (v: string) => setMe((m) => ({ ...m, [k]: v }));

  // Prefill where you are, from the IP. Only empty fields are filled.
  useEffect(() => {
    fetch("/api/geo")
      .then((r) => r.json())
      .then((g: { country: string | null; city: string | null }) =>
        setMe((m) => ({ ...m, country: m.country || (g.country && countries.some((c) => c.code === g.country) ? g.country : ""), city: m.city || g.city || "" })),
      )
      .catch(() => {});
  }, [countries]);

  async function take(file: File | undefined | null) {
    if (!file || !file.type.startsWith("image/")) return;
    setShot((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(file); });
    setReadErr(null);
    setProgress(0);
    setPhase("reading");
    try {
      const c = await readScreenshot(file, setProgress);
      const found = [c.country, c.age, c.sign].filter(Boolean).length;
      setCard(toCard(c));
      if (found < 3) setReadErr(found === 0 ? "We couldn’t read this one. Is it the Audio Twin card? Fill it in below or try another screenshot." : "We read most of it. Fill in the gaps.");
    } catch {
      setReadErr("Something went wrong reading it. Fill it in below.");
    }
    setPhase("form");
  }

  // Warm the reader up while they find their screenshot.
  useEffect(() => {
    const t = setTimeout(() => { getWorker().catch(() => {}); }, 800);
    return () => clearTimeout(t);
  }, []);

  // Once the card shows, bring it into view and point at the first gap.
  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (phase !== "form") return;
    cardRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [phase]);

  // Paste a screenshot anywhere on the page.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith("image/"));
      if (f) { e.preventDefault(); take(f); }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  const adult = !me.age || Number(me.age) >= 18;
  const picker = (
    <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
  );

  if (phase === "pick") {
    return (
      <div className="app-wrap" style={{ width: "100%" }}>
        {picker}
        <button
          type="button"
          className={`drop${drag ? " drop--on" : ""}`}
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files[0]); }}
        >
          <span className="drop__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="4" /><circle cx="9" cy="9" r="2" /><path d="m21 15-5-5L5 21" /></svg>
          </span>
          <span className="drop__title">Add your Audio Twin screenshot</span>
          <span className="drop__sub">The card that says “Your audio twin is close to…”. It’s read on your phone and never uploaded.</span>
        </button>
        <p className="hint drop__how">In Spotify: <b>Wrapped</b> → swipe to <b>Your audio twin</b> → take a screenshot.</p>
        <button type="button" className="plain-btn" style={{ justifySelf: "center" }} onClick={() => setPhase("form")}>No screenshot? Type it in instead</button>
      </div>
    );
  }

  if (phase === "reading") {
    return (
      <div className="app-wrap" style={{ width: "100%" }}>
        <div className="reading">
          {shot && <img src={shot} alt="" className="reading__shot" />}
          <div className="reading__body">
            <p className="reading__title">Reading your card…</p>
            <div className="bar"><span style={{ width: `${Math.max(6, Math.round(progress * 100))}%` }} /></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="app-wrap" style={{ width: "100%" }}>
      {picker}
      <input type="hidden" name="twinListens" value={card.listens} />
      <input type="hidden" name="twinJoined" value={card.joined} />

      <div className="tcard" ref={cardRef}>
        <div className="tcard__top">
          <span className="tcard__label">{shot ? "From your screenshot" : "Your Audio Twin card"}</span>
          <button type="button" className="tcard__swap" onClick={() => fileRef.current?.click()}>{shot ? "Change" : "Use a screenshot"}</button>
        </div>
        {readErr && <p className="tcard__note">{readErr}</p>}
        <label className="tcard__lead" htmlFor="twinCity">Your audio twin is close to</label>
        <div className="tcard__place">
          <input id="twinCity" name="twinCity" placeholder="City" value={card.city} onChange={(e) => setC("city")(e.target.value)} autoComplete="off" />
          <Big text={countries.find((c) => c.code === card.country)?.name ?? ""} placeholder="Country">
            <CountrySelect id="twinCountry" name="twinCountry" value={card.country} onChange={setC("country")} countries={countries} />
          </Big>
        </div>
        <div className="tcard__grid">
          <label>Age<input name="twinAge" inputMode="numeric" pattern="[0-9]*" autoComplete="off" enterKeyHint="next" required placeholder="20" value={card.age} onChange={(e) => setC("age")(e.target.value.replace(/\D/g, "").slice(0, 2))} /></label>
          <label>Star sign<Big text={card.sign} placeholder="Choose"><Sign id="twinSign" name="twinSign" value={card.sign} onChange={setC("sign")} /></Big></label>
          <label>Usually listens<input placeholder="Optional" value={card.listens} onChange={(e) => setC("listens")(e.target.value)} /></label>
          <label>Joined Spotify<input placeholder="Optional" value={card.joined} onChange={(e) => setC("joined")(e.target.value)} /></label>
        </div>
        <p className="tcard__hint">Tap anything to fix it.</p>
      </div>

      <div className="box">
        <div className="box__head">
          <h2>Now you</h2>
          <p>Your twin’s card describes you, so this is how they find you.</p>
        </div>
        <div className="grid2">
          <div className="field"><label htmlFor="age">Your age</label><input id="age" name="age" inputMode="numeric" pattern="[0-9]*" autoComplete="off" enterKeyHint="next" required placeholder="22" value={me.age} onChange={(e) => setM("age")(e.target.value.replace(/\D/g, "").slice(0, 2))} /></div>
          <div className="field"><label htmlFor="sign">Your star sign</label><Sign id="sign" name="sign" value={me.sign} onChange={setM("sign")} /></div>
          <div className="field"><label htmlFor="city">Your city</label><input id="city" name="city" placeholder="Optional" autoComplete="address-level2" value={me.city} onChange={(e) => setM("city")(e.target.value)} /></div>
          <div className="field"><label htmlFor="country">Your country</label><CountrySelect id="country" name="country" value={me.country} onChange={setM("country")} countries={countries} /></div>
        </div>
        <div className="field">
          <label htmlFor="email">Email me when my twin shows up</label>
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" placeholder="you@email.com" />
        </div>
        {adult && (
          <div className="field">
            <label htmlFor="handle">Your X or Instagram, to swap if you match</label>
            <div className="handle-row">
              <select name="handlePlatform" aria-label="Where" defaultValue="twitter"><option value="twitter">X</option><option value="instagram">Instagram</option></select>
              <input id="handle" name="handle" placeholder="@yourname (optional)" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
            </div>
            <p className="hint">Hidden until you both press Reveal.</p>
          </div>
        )}
      </div>

      <div className="submit-bar">
        {state.error && <p className="err" role="alert">{state.error}</p>}
        <button className="btn btn--primary btn-block" disabled={pending}>{pending ? "Finding…" : "Find my twin"}</button>
      </div>
      <p className="hint" style={{ textAlign: "center" }}>Nothing is public. Delete it any time. Not affiliated with Spotify.</p>
    </form>
  );
}
