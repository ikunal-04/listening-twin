export const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;
export type Sign = (typeof SIGNS)[number];

export interface Profile {
  id: string;
  sign: string;
  country: string;
  topKey: string;
  twinSign: string;
  twinCountry: string;
  twinTopKey: string;
  sharedKeys: string[];
}

export type MatchKind = "exact" | "likely" | "closest";
export interface MatchResult {
  kind: MatchKind;
  score: number;
  sharedKeys: string[];
}

export const MIN_SCORE = 20;

/** Does x's description of their twin fit y's real details? (age deliberately ignored) */
export function describes(x: Profile, y: Profile): boolean {
  return x.twinSign === y.sign && x.twinCountry === y.country;
}

export function classify(a: Profile, b: Profile): MatchResult {
  const bShared = new Set(b.sharedKeys);
  const sharedKeys = [...new Set(a.sharedKeys)].filter((k) => bShared.has(k));
  const ab = describes(a, b);
  const ba = describes(b, a);
  const crossAB = a.twinTopKey === b.topKey;
  const crossBA = b.twinTopKey === a.topKey;

  if (ab && ba && crossAB && crossBA) return { kind: "exact", score: 100, sharedKeys };
  if ((ab || ba) && crossAB && crossBA) return { kind: "likely", score: 95, sharedKeys };

  let score = Math.min(sharedKeys.length * 15, 45);
  if (a.topKey === b.topKey) score += 15;
  if (crossAB) score += 15;
  if (crossBA) score += 15;
  if (ab) score += 10;
  if (ba) score += 10;
  if (!ab && !ba && a.country === b.country) score += 5;
  return { kind: "closest", score: Math.min(score, 94), sharedKeys };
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
