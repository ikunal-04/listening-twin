import "server-only";
import type { MatchKind } from "./match";

export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export interface Email { to: string; subject: string; html: string; text: string }

/** Sends through Resend's HTTP API. Without RESEND_API_KEY it logs and skips, so local runs never fail. */
export async function sendEmail(mail: Email): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[email skipped: no RESEND_API_KEY] to=${mail.to} subject="${mail.subject}"`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? "Listening Twin <onboarding@resend.dev>",
        to: [mail.to],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`[email failed] ${res.status} ${await res.text()}`);
    return res.ok;
  } catch (e) {
    console.error("[email failed]", e);
    return false;
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export interface TwinSummary { kind: MatchKind; score: number; who: string; topLabel: string }

function layout(title: string, lines: string[], cta: { href: string; label: string }, foot: string): { html: string; text: string } {
  const html = `<!doctype html><html><body style="margin:0;background:#0d0b12;font-family:Helvetica,Arial,sans-serif;color:#fff4e8">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:520px;border-radius:20px;overflow:hidden" cellpadding="0" cellspacing="0">
<tr><td style="height:8px;background:linear-gradient(90deg,#ff3d9a,#ff7a2f,#ffe23d,#c4f53a,#3ee0ff)"></td></tr>
<tr><td style="background:#1b1722;padding:32px 28px">
<p style="margin:0 0 8px;font-size:13px;color:#c4f53a;font-weight:bold">Listening Twin</p>
<h1 style="margin:0 0 16px;font-size:28px;line-height:1.15;color:#fff4e8">${esc(title)}</h1>
${lines.map((l) => `<p style="margin:0 0 12px;font-size:16px;line-height:1.5;color:#fff4e8">${esc(l)}</p>`).join("")}
<p style="margin:24px 0 0"><a href="${esc(cta.href)}" style="display:inline-block;background:#c4f53a;color:#0d0b12;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:999px">${esc(cta.label)}</a></p>
</td></tr>
<tr><td style="background:#15121b;padding:16px 28px;font-size:12px;line-height:1.5;color:#b8ae9f">${esc(foot)}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [title, "", ...lines, "", `${cta.label}: ${cta.href}`, "", foot].join("\n");
  return { html, text };
}

const FOOT = "You get this because you asked Listening Twin to email you about your Wrapped Audio Twin. Stop these emails from your private page. Not affiliated with Spotify.";

function describe(t: TwinSummary): string {
  return `${t.who}. Their top song: ${t.topLabel}.`;
}

export function welcomeEmail(to: string, link: string, best: TwinSummary | null): Email {
  const lines = [
    "This is your private link. It is the only way back to your page, so keep this email.",
    best
      ? best.kind === "closest"
        ? `Your closest twin so far is ${best.score}%: ${describe(best)} We will email you when someone closer, or your exact twin, signs up.`
        : `Good news already: ${describe(best)} Open your page and press Reveal.`
      : "Nobody close has signed up yet. We will email you the moment your twin does.",
  ];
  return { to, subject: best && best.kind !== "closest" ? "We found your Audio Twin" : "Your Listening Twin link", ...layout("Your Audio Twin page", lines, { href: link, label: "Open my page" }, FOOT) };
}

export function matchEmail(to: string, link: string, t: TwinSummary): Email {
  const subject =
    t.kind === "exact" ? "We found your Audio Twin" : t.kind === "likely" ? "Your Audio Twin very likely just signed up" : `A closer twin just showed up (${t.score}%)`;
  const title = t.kind === "exact" ? "It’s them." : t.kind === "likely" ? "Very likely them." : `A ${t.score}% twin just showed up.`;
  const lines = [describe(t), "Their handle stays hidden until you both press Reveal on your pages."];
  return { to, subject, ...layout(title, lines, { href: link, label: "See my twin" }, FOOT) };
}

export function revealEmail(to: string, link: string, mutual: boolean): Email {
  return mutual
    ? { to, subject: "Handles unlocked: say hi to your twin", ...layout("You both pressed Reveal.", ["Their handle is on your page now. Go say hi."], { href: link, label: "See their handle" }, FOOT) }
    : { to, subject: "Your twin pressed Reveal", ...layout("Your twin wants to connect.", ["They pressed Reveal. Press it too and you both see each other’s handle."], { href: link, label: "Open my page" }, FOOT) };
}
