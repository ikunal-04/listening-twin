"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { block, createEntry, deleteEntry, notifyAfterCreate, notifyReveal, reveal, setEmail } from "@/lib/entries";
import { songKey } from "@/lib/normalize";
import { SIGNS } from "@/lib/match";
import { COUNTRY_CODES } from "@/lib/countries";
import type { SharedSong } from "@/db/schema";
import { warmShareCard } from "@/lib/warm";

export type FormState = { error: string | null };

type RawSong = { title?: unknown; artist?: unknown; plays?: unknown };

function parseSong(raw: RawSong | undefined): { key: string; label: string } | null {
  const title = typeof raw?.title === "string" ? raw.title.trim().slice(0, 120) : "";
  const artist = typeof raw?.artist === "string" ? raw.artist.trim().slice(0, 120) : "";
  if (!title || !artist) return null;
  const key = songKey(title, artist);
  if (key.startsWith("|") || key.endsWith("|")) return null;
  return { key, label: `${title} — ${artist}` };
}

function json<T>(v: FormDataEntryValue | null): T | undefined {
  try {
    return typeof v === "string" ? (JSON.parse(v) as T) : undefined;
  } catch {
    return undefined;
  }
}

function parseEmail(v: string): string | null {
  const e = v.trim().slice(0, 200);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? e : null;
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const region = (f: FormData, k: string) => str(f, k).slice(0, 60) || null;

export async function submitEntry(_: FormState, f: FormData): Promise<FormState> {
  const sign = str(f, "sign");
  const twinSign = str(f, "twinSign");
  const country = str(f, "country");
  const twinCountry = str(f, "twinCountry");
  if (!SIGNS.includes(sign as never) || !SIGNS.includes(twinSign as never)) return { error: "Pick both star signs." };
  if (!COUNTRY_CODES.has(country) || !COUNTRY_CODES.has(twinCountry)) return { error: "Pick both countries." };

  const top = parseSong(json<RawSong>(f.get("top")));
  const twinTop = parseSong(json<RawSong>(f.get("twinTop")));
  if (!top) return { error: "Add your #1 song." };
  if (!twinTop) return { error: "Add your twin's top song." };

  const sharedRaw = json<RawSong[]>(f.get("shared")) ?? [];
  const shared: SharedSong[] = [];
  for (const r of sharedRaw.slice(0, 5)) {
    const s = parseSong(r);
    if (!s || shared.some((x) => x.key === s.key)) continue;
    const plays = Number(r.plays);
    shared.push({ ...s, plays: Number.isFinite(plays) && plays > 0 ? Math.min(Math.round(plays), 100000) : null });
  }
  if (shared.length === 0) return { error: "Add at least one song you both play." };

  const isAdult = f.get("isAdult") === "on";
  if (f.get("consent") !== "on") return { error: "Please accept the consent checkbox." };
  let handle: string | null = null;
  let handlePlatform: "twitter" | "instagram" | null = null;
  if (isAdult) {
    handle = str(f, "handle").replace(/^@/, "");
    if (!/^[A-Za-z0-9._]{1,30}$/.test(handle)) return { error: "Enter a valid handle (letters, numbers, . and _)." };
    handlePlatform = str(f, "handlePlatform") === "instagram" ? "instagram" : "twitter";
  }

  const emailRaw = str(f, "email").toLowerCase();
  const email = emailRaw ? parseEmail(emailRaw) : null;
  if (emailRaw && !email) return { error: "Write an email address with an @, like name@example.com." };

  const { id, secret } = await createEntry({
    sign, country, region: region(f, "region"), top,
    twinSign, twinCountry, twinRegion: region(f, "twinRegion"), twinTop,
    shared, isAdult, handle, handlePlatform, email,
  });
  after(() => notifyAfterCreate(id).catch((e) => console.error("[notify]", e)));
  after(() => warmShareCard(id));
  redirect(`/me/${secret}?new=1`);
}

export async function revealAction(secret: string, targetId: string) {
  const err = await reveal(secret, targetId);
  if (!err) after(() => notifyReveal(secret, targetId).catch((e) => console.error("[notify]", e)));
  revalidatePath(`/me/${secret}`);
  return err;
}

export async function blockAction(secret: string, targetId: string) {
  await block(secret, targetId);
  revalidatePath(`/me/${secret}`);
}

export async function deleteAction(secret: string) {
  await deleteEntry(secret);
  redirect("/");
}

export async function emailAction(secret: string, raw: string | null): Promise<string | null> {
  const email = raw ? parseEmail(raw.toLowerCase()) : null;
  if (raw && !email) return "Write an email address with an @, like name@example.com.";
  await setEmail(secret, email);
  revalidatePath(`/me/${secret}`);
  return null;
}
