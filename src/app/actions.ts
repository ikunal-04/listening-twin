"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { block, createEntry, deleteEntry, notifyAfterCreate, notifyReveal, reveal, setEmail } from "@/lib/entries";
import { SIGNS } from "@/lib/match";
import { COUNTRY_CODES } from "@/lib/countries";
import { warmShareCard } from "@/lib/warm";

export type FormState = { error: string | null };

function parseEmail(v: string): string | null {
  const e = v.trim().slice(0, 200);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? e : null;
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const city = (f: FormData, k: string) => str(f, k).replace(/\s+/g, " ").slice(0, 60) || null;
const age = (f: FormData, k: string) => {
  const n = Number(str(f, k));
  return Number.isInteger(n) && n >= 13 && n <= 99 ? n : null;
};

export async function submitEntry(_: FormState, f: FormData): Promise<FormState> {
  const twinSign = str(f, "twinSign");
  const twinCountry = str(f, "twinCountry");
  const twinAge = age(f, "twinAge");
  if (!SIGNS.includes(twinSign as never) || !COUNTRY_CODES.has(twinCountry) || !twinAge) return { error: "Your twin’s card needs a star sign, an age and a country." };

  const sign = str(f, "sign");
  const country = str(f, "country");
  const myAge = age(f, "age");
  if (!myAge) return { error: "Add your age (13 or over)." };
  if (!SIGNS.includes(sign as never)) return { error: "Pick your star sign." };
  if (!COUNTRY_CODES.has(country)) return { error: "Pick your country." };

  let handle: string | null = str(f, "handle").replace(/^@/, "") || null;
  if (handle && !/^[A-Za-z0-9._]{1,30}$/.test(handle)) return { error: "Enter a valid handle (letters, numbers, . and _)." };
  if (myAge < 18) handle = null;
  const handlePlatform = handle ? (str(f, "handlePlatform") === "instagram" ? "instagram" : "twitter") : null;

  const emailRaw = str(f, "email").toLowerCase();
  const email = emailRaw ? parseEmail(emailRaw) : null;
  if (emailRaw && !email) return { error: "Write an email address with an @, like name@example.com." };

  const { id, secret } = await createEntry({
    sign, age: myAge, country, city: city(f, "city"),
    twinSign, twinAge, twinCountry, twinCity: city(f, "twinCity"),
    twinListens: str(f, "twinListens").slice(0, 40) || null,
    twinJoined: str(f, "twinJoined").slice(0, 40) || null,
    handle, handlePlatform, email,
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
