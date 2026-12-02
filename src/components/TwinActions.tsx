"use client";

import { useState, useTransition } from "react";
import { blockAction, deleteAction, revealAction } from "@/app/actions";

export function RevealButtons({ secret, targetId, iRevealed, canReveal }: { secret: string; targetId: string; iRevealed: boolean; canReveal: boolean }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {canReveal ? (
          <button
            disabled={pending || iRevealed}
            onClick={() => start(async () => setErr(await revealAction(secret, targetId)))}
            className="rounded-xl bg-pink px-4 py-2 font-semibold text-ink disabled:opacity-60"
          >
            {iRevealed ? "Waiting for them to reveal…" : "Reveal handles"}
          </button>
        ) : (
          <span className="rounded-xl bg-ink-3 px-4 py-2 text-sm text-muted">Reveal is 18+ only</span>
        )}
        <button
          disabled={pending}
          onClick={() => confirm("Hide this person for good?") && start(() => blockAction(secret, targetId))}
          className="rounded-xl px-3 py-2 text-sm text-muted hover:text-cream"
        >
          Not them / block
        </button>
      </div>
      {err && <p className="text-sm text-pink">{err}</p>}
    </div>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={async () => { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }}
      className="rounded-xl bg-ink-3 px-4 py-2 text-sm"
    >
      {done ? "Copied ✓" : label}
    </button>
  );
}

export function DeleteButton({ secret }: { secret: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => confirm("Delete your entry? This can't be undone.") && start(() => deleteAction(secret))}
      className="text-sm text-muted underline"
    >
      Delete my entry
    </button>
  );
}
