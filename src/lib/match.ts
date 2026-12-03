export const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;
export type Sign = (typeof SIGNS)[number];

/** A person as typed in, and their twin as the Wrapped card describes them. */
export interface Profile {
  id: string;
  sign: string;
  age: number;
  country: string;
  city: string | null;
  twinSign: string;
  twinAge: number;
  twinCountry: string;
  twinCity: string | null;
}

export type MatchKind = "exact" | "likely" | "closest";
export interface MatchResult {
  kind: MatchKind;
  score: number;
}

export const MIN_SCORE = 30;

export const cityKey = (c: string | null | undefined) =>
  (c ?? "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * How well x's card describes y, out of 100. Sign, age and country are the card's core;
 * the city only adds a little, since Wrapped names a city the twin is merely "close to".
 */
export function fit(x: Profile, y: Profile): { points: number; full: boolean } {
  const sign = x.twinSign === y.sign;
  const ageGap = Math.abs(x.twinAge - y.age);
  const country = x.twinCountry === y.country;
  const city = country && !!x.twinCity && cityKey(x.twinCity) === cityKey(y.city);
  const points = (sign ? 30 : 0) + (ageGap === 0 ? 30 : ageGap === 1 ? 15 : 0) + (country ? 25 : 0) + (city ? 15 : 0);
  return { points, full: sign && ageGap === 0 && country };
}

export function classify(a: Profile, b: Profile): MatchResult {
  const ab = fit(a, b);
  const ba = fit(b, a);
  if (ab.full && ba.full) return { kind: "exact", score: 100 };
  // Twins need not be mutual: if a's card is exactly b, b is very likely a's twin.
  if (ab.full || ba.full) return { kind: "likely", score: 95 };
  const hi = Math.max(ab.points, ba.points);
  const lo = Math.min(ab.points, ba.points);
  return { kind: "closest", score: Math.min(Math.round(hi * 0.75 + lo * 0.25), 90) };
}

/** Best candidate for `me`, skipping itself and excluded (blocked) ids. */
export function best(
  me: Profile,
  candidates: Profile[],
  excluded: Set<string> = new Set(),
): { profile: Profile; result: MatchResult } | null {
  let top: { profile: Profile; result: MatchResult } | null = null;
  for (const c of candidates) {
    if (c.id === me.id || excluded.has(c.id)) continue;
    const result = classify(me, c);
    if (result.score < MIN_SCORE) continue;
    if (!top || result.score > top.result.score) top = { profile: c, result };
  }
  return top;
}
