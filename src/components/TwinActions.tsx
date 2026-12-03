"use client";

import { useEffect, useState, useTransition } from "react";
import { blockAction, deleteAction, emailAction, revealAction } from "@/app/actions";

export function RevealButtons({ secret, targetId, iRevealed, canReveal }: { secret: string; targetId: string; iRevealed: boolean; canReveal: boolean }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="btn-row" style={{ alignItems: "center" }}>
      {canReveal ? (
        <button className="btn btn--primary" disabled={pending || iRevealed} onClick={() => start(async () => setErr(await revealAction(secret, targetId)))}>
          {iRevealed ? "Waiting for them" : "Reveal handles"}
        </button>
      ) : (
        <span className="badge badge--quiet">Handle swaps are 18 and over</span>
      )}
      <button className="plain-btn" disabled={pending} onClick={() => confirm("Hide this person for good?") && start(() => blockAction(secret, targetId))}>
        Not them
      </button>
      {err && <p className="hint" role="alert">{err}</p>}
    </div>
  );
}

/** The phone's own share sheet (WhatsApp, Instagram, Messages…). Renders nothing where it is not supported. */
export function ShareButton({ text, url, label = "Share" }: { text: string; url: string; label?: string }) {
  const [can, setCan] = useState(false);
  useEffect(() => { setCan(typeof navigator !== "undefined" && "share" in navigator); }, []);
  if (!can) return null;
  return (
    <button type="button" className="btn btn--secondary" onClick={() => navigator.share({ text, url }).catch(() => {})}>
      {label}
    </button>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="btn btn--secondary" onClick={async () => { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }}>
      {done ? "Copied" : label}
    </button>
  );
}

export function DeleteButton({ secret }: { secret: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" className="plain-btn" disabled={pending} onClick={() => confirm("Delete your entry? This cannot be undone.") && start(() => deleteAction(secret))}>
      Delete my entry
    </button>
  );
}

export function EmailPrefs({ secret, email }: { secret: string; email: string | null }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const [value, setValue] = useState("");
  if (email) {
    return (
      <div className="btn-row" style={{ alignItems: "center" }}>
        <p className="hint" style={{ flex: "1 1 auto", margin: 0 }}>We email <b>{email}</b> when your twin or a closer match shows up.</p>
        <button type="button" className="plain-btn" disabled={pending} onClick={() => start(async () => setErr(await emailAction(secret, null)))}>Stop emails</button>
      </div>
    );
  }
  return (
    <form className="email-form" onSubmit={(e) => { e.preventDefault(); start(async () => setErr(await emailAction(secret, value))); }}>
      <div className="field" style={{ flex: "1 1 260px" }}>
        <label htmlFor="notify-email">Email me when my twin shows up</label>
        <input id="notify-email" type="email" autoComplete="email" inputMode="email" required value={value} onChange={(e) => setValue(e.target.value)} />
      </div>
      <button className="btn btn--secondary" disabled={pending}>Turn on emails</button>
      {err && <p className="hint" role="alert" style={{ flexBasis: "100%" }}>{err}</p>}
    </form>
  );
}
