"use client";

import { useState, useTransition } from "react";
import { blockAction, deleteAction, revealAction } from "@/app/actions";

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
