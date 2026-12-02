import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { getDashboard, type TwinView } from "@/lib/entries";
import { countryName } from "@/lib/countries";
import { CopyButton, DeleteButton, RevealButtons } from "@/components/TwinActions";

export const instant = false;

export const metadata: Metadata = { title: "Your listening twin", robots: { index: false } };

const BADGE = {
  exact: { text: "It's them 🎯", cls: "bg-sun text-ink" },
  likely: { text: "Very likely your twin", cls: "bg-pink text-ink" },
  closest: { text: "Closest twin so far", cls: "bg-violet text-ink" },
} as const;

function TwinCard({ t, secret, request }: { t: TwinView; secret: string; request?: boolean }) {
  const b = BADGE[t.result.kind];
  return (
    <article className="space-y-4 rounded-3xl border border-ink-3 bg-ink-2 p-6">
      <div className="flex items-center justify-between">
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${b.cls}`}>{request ? "Wants to connect 👋" : b.text}</span>
        <span className="font-display text-4xl font-extrabold">{t.result.score}%</span>
      </div>
      <p className="font-display text-2xl font-extrabold">
        A {t.sign} in {t.region ? `${t.region}, ` : ""}{countryName(t.country)}
      </p>
      <p className="text-muted">Top song: <span className="text-cream">{t.topLabel}</span></p>
      {t.sharedLabels.length > 0 && (
        <ul className="space-y-1 text-sm">
          {t.sharedLabels.map((l) => <li key={l}>🎧 {l}</li>)}
        </ul>
      )}
      {t.handle ? (
        <a
          href={t.handle.platform === "instagram" ? `https://instagram.com/${t.handle.handle}` : `https://x.com/${t.handle.handle}`}
          target="_blank"
          className="block rounded-2xl bg-sun px-4 py-3 text-center font-display text-xl font-extrabold text-ink"
        >
          @{t.handle.handle} on {t.handle.platform === "instagram" ? "Instagram" : "X"} →
        </a>
      ) : (
        <>
          {t.theyRevealed && !t.iRevealed && <p className="text-sm text-sun">They already pressed reveal. Your turn.</p>}
          <RevealButtons secret={secret} targetId={t.id} iRevealed={t.iRevealed} canReveal={t.canReveal} />
        </>
      )}
    </article>
  );
}

export default async function Me({ params, searchParams }: PageProps<"/me/[secret]">) {
  const { secret } = await params;
  const { new: isNew } = await searchParams;
  const data = await getDashboard(secret);
  if (!data) notFound();
  const { me, twins, requests } = data;

  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const privateUrl = `${origin}/me/${secret}`;
  const publicUrl = `${origin}/l/${me.id}`;
  const found = twins.find((t) => t.result.kind !== "closest");
  const tweet = found
    ? `I found my Spotify Wrapped listening twin 🎯 ${found.result.score}% match. Find yours:`
    : `Looking for my Wrapped listening twin 👀 a ${me.twinSign} in ${countryName(me.twinCountry)} whose top song is ${me.twinTopLabel}. Is this you?`;

  return (
    <div className="space-y-8">
      {isNew && (
        <div className="space-y-3 rounded-2xl border border-sun/60 bg-sun/10 p-4">
          <p className="font-semibold text-sun">Save this page. It&apos;s your private link — there&apos;s no login.</p>
          <p className="text-sm text-muted">Come back to see if your twin showed up.</p>
          <CopyButton text={privateUrl} label="Copy my private link" />
        </div>
      )}

      <h1 className="font-display text-4xl font-extrabold tracking-tight">Your listening twin</h1>

      {twins.length === 0 ? (
        <div className="space-y-2 rounded-3xl border border-dashed border-ink-3 p-6">
          <p className="font-display text-2xl font-extrabold">No twin yet.</p>
          <p className="text-muted">Nobody close has signed up yet. Post your card below — your twin might be one retweet away.</p>
        </div>
      ) : (
        twins.map((t) => <TwinCard key={t.id} t={t} secret={secret} />)
      )}

      {requests.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-extrabold">They think you&apos;re their twin</h2>
          {requests.map((t) => <TwinCard key={t.id} t={t} secret={secret} request />)}
        </div>
      )}

      <section className="space-y-3 rounded-2xl bg-ink-2/70 p-5">
        <h2 className="font-display text-xl font-extrabold">Help your twin find you</h2>
        <p className="text-sm text-muted">Shares only what your Wrapped says about your twin, never you or your handle.</p>
        <div className="flex flex-wrap gap-2">
          <a
            target="_blank"
            href={`https://x.com/intent/post?${new URLSearchParams({ text: tweet, url: found ? origin : publicUrl })}`}
            className="rounded-xl bg-cream px-4 py-2 text-sm font-semibold text-ink"
          >
            Post on X
          </a>
          <CopyButton text={publicUrl} label="Copy share link" />
        </div>
      </section>

      <div className="flex items-center justify-between border-t border-ink-3 pt-4">
        <CopyButton text={privateUrl} label="Copy my private link" />
        <DeleteButton secret={secret} />
      </div>
    </div>
  );
}
