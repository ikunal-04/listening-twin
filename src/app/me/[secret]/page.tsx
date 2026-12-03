import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { getDashboard, isLegacy, twinLine, type TwinView } from "@/lib/entries";
import { CopyButton, DeleteButton, EmailPrefs, RevealButtons, ShareButton } from "@/components/TwinActions";

export const instant = false;
export const metadata: Metadata = { title: "Your Audio Twin", robots: { index: false } };

const BADGE = { exact: "It’s them", likely: "Very likely them", closest: "Closest twin so far" } as const;

function TwinCard({ t, secret, request }: { t: TwinView; secret: string; request?: boolean }) {
  return (
    <article className="twin">
      <div className="twin__top">
        <span className={t.result.kind === "closest" && !request ? "badge badge--quiet" : "badge"}>{request ? "Thinks you are their twin" : BADGE[t.result.kind]}</span>
        <span className="twin__score">{t.result.score}%</span>
      </div>
      <p className="twin__who">{t.who[0].toUpperCase() + t.who.slice(1)}</p>
      {t.handle ? (
        <a className="handle" target="_blank" rel="noreferrer" href={t.handle.platform === "instagram" ? `https://instagram.com/${t.handle.handle}` : `https://x.com/${t.handle.handle}`}>
          @{t.handle.handle} on {t.handle.platform === "instagram" ? "Instagram" : "X"}
        </a>
      ) : !t.canReveal ? (
        <p className="twin__meta">Handles can be swapped when both of you are 18+ and added one.</p>
      ) : (
        <>
          {t.theyRevealed && !t.iRevealed && <p className="note">They already pressed Reveal. Your turn.</p>}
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
    ? `I found my Spotify Wrapped Audio Twin. ${found.result.score}% match. Find yours:`
    : `Looking for my Spotify Wrapped Audio Twin: ${twinLine(me)}. Is this you?`;

  return (
    <div className="app-wrap">
      {isNew && (
        <div className="notice">
          <p><b>Bookmark this page.</b> It is your private link and there is no login.</p>
          <p className="hint">Come back to see if your twin has signed up.</p>
          <div><CopyButton text={privateUrl} label="Copy my private link" /></div>
        </div>
      )}

      <div className="app-head">
        <p className="kicker">Your page</p>
        <h1>Your Audio Twin</h1>
      </div>

      {isLegacy(me) ? (
        <div className="box">
          <div className="box__head"><h2>Matching works from screenshots now</h2><p>We rebuilt Listening Twin: add a screenshot of your Audio Twin card and we match you by age, star sign and place. Your old entry can’t match anymore, so make a new one, then delete this one below.</p></div>
          <div><a className="btn btn--primary" href="/find">Add my screenshot</a></div>
        </div>
      ) : twins.length === 0 ? (
        <div className="box">
          <div className="box__head"><h2>No match yet</h2><p>Nobody close has added their card so far. Post your card on X: your twin may be one repost away.</p></div>
        </div>
      ) : (
        twins.map((t) => <TwinCard key={t.id} t={t} secret={secret} />)
      )}

      {requests.length > 0 && (
        <div className="app-wrap">
          <div className="app-head"><h1 style={{ fontSize: "var(--t-h3)" }}>People who think you are their twin</h1></div>
          {requests.map((t) => <TwinCard key={t.id} t={t} secret={secret} request />)}
        </div>
      )}

      <div className="box">
        <div className="box__head">
          <h2>Help your twin find you</h2>
          <p>The post shows what Wrapped says about your twin. Never you, never your handle.</p>
        </div>
        <div className="btn-row">
          <a className="btn btn--primary" target="_blank" rel="noreferrer" href={`https://x.com/intent/post?${new URLSearchParams({ text: tweet, url: found ? origin : publicUrl })}`}>Post on X</a>
          <ShareButton text={tweet} url={found ? origin : publicUrl} label="WhatsApp, Instagram…" />
          <CopyButton text={publicUrl} label="Copy share link" />
        </div>
      </div>

      <div className="box">
        <div className="box__head"><h2>Emails about your twin</h2><p>One email when your twin signs up, or when a clearly closer twin does.</p></div>
        <EmailPrefs secret={secret} email={me.email} />
      </div>

      <div className="row-end">
        <CopyButton text={privateUrl} label="Copy my private link" />
        <DeleteButton secret={secret} />
      </div>
    </div>
  );
}
