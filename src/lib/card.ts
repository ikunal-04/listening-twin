import { COUNTRIES } from "./countries";
import { SIGNS } from "./match";

/** What the Wrapped 2026 Audio Twin card says, read from a screenshot. Any field can be missing. */
export interface TwinCard {
  city: string | null;
  country: string | null; // ISO code
  age: number | null;
  sign: string | null;
  listens: string | null;
  joined: string | null; // "August 2025"
}

const ALIASES: Record<string, string> = {
  usa: "US", us: "US", "united states of america": "US", america: "US",
  uk: "GB", "great britain": "GB", england: "GB", scotland: "GB", wales: "GB", "northern ireland": "GB", britain: "GB",
  uae: "AE", "the netherlands": "NL", holland: "NL", "south korea": "KR", korea: "KR", "north korea": "KP",
  russia: "RU", "russian federation": "RU", turkey: "TR", turkiye: "TR", "czech republic": "CZ", vietnam: "VN", "viet nam": "VN",
  "ivory coast": "CI", "cote d'ivoire": "CI", macau: "MO", "hong kong": "HK", "the philippines": "PH", "dr congo": "CD",
  "republic of the congo": "CG", "bosnia": "BA", "eswatini": "SZ", "swaziland": "SZ", "cape verde": "CV", "burma": "MM",
  "east timor": "TL", "palestine": "PS", "taiwan": "TW", "the bahamas": "BS", "the gambia": "GM", "vatican": "VA",
};
const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[.’']/g, "").replace(/\s+/g, " ").trim();
const BY_NAME = new Map<string, string>(COUNTRIES.map((c) => [fold(c.name), c.code]));
for (const [k, v] of Object.entries(ALIASES)) BY_NAME.set(fold(k), v);

export function countryCode(name: string): string | null {
  const n = fold(name).replace(/^the /, "");
  return BY_NAME.get(n) ?? BY_NAME.get(`the ${n}`) ?? null;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function lev(a: string, b: string): number {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return d[b.length];
}

/** A star sign in a word, forgiving a misread letter or two. */
function signIn(text: string): string | null {
  for (const w of text.split(/[^A-Za-z]+/)) {
    if (w.length < 3) continue;
    const l = w.toLowerCase();
    const hit = SIGNS.find((s) => lev(l, s.toLowerCase()) <= (s.length > 5 ? 2 : 1));
    if (hit) return hit;
  }
  return null;
}

/** Reads the text recognition output of an Audio Twin card. */
export function parseCard(raw: string): TwinCard {
  const lines = raw.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  const card: TwinCard = { city: null, country: null, age: null, sign: null, listens: null, joined: null };

  // "Your audio twin is close to" / "New Braunfels, USA" (the place can wrap onto two lines)
  const head = lines.findIndex((l) => /close\s*to\b/i.test(l));
  if (head >= 0) {
    const after = lines[head].replace(/^.*close\s*to\b/i, "").trim();
    const place: string[] = after ? [after] : [];
    for (let i = head + 1; i < lines.length && place.length < 2; i++) {
      if (/\b(age|star\s*sign)\b/i.test(lines[i])) break;
      place.push(lines[i]);
    }
    const joined = place.join(" ").replace(/[^\p{L}\p{N},.'’() -]/gu, "").trim();
    const comma = joined.lastIndexOf(",");
    if (comma > 0) {
      card.city = joined.slice(0, comma).trim() || null;
      card.country = countryCode(joined.slice(comma + 1));
    } else {
      card.country = countryCode(joined);
      if (!card.country) card.city = joined || null;
    }
  }

  // "Age  Star sign" then "20  Libra"
  const labels = lines.findIndex((l) => /\bage\b/i.test(l) || /star\s*sign/i.test(l));
  if (labels >= 0) {
    for (const l of lines.slice(labels + 1, labels + 3)) {
      card.age ??= Number(l.match(/\b(1[3-9]|[2-9]\d)\b/)?.[1]) || null;
      card.sign ??= signIn(l);
    }
  }
  card.sign ??= signIn(lines.slice(head >= 0 ? head : 0).join(" "));

  // "Usually listens  Joined Spotify" then "Early evening  August 2025"
  const month = new RegExp(`\\b(${MONTHS.join("|")})\\s*(20\\d\\d)\\b`, "i");
  const rowAt = lines.findIndex((l) => month.test(l));
  if (rowAt >= 0) {
    const m = lines[rowAt].match(month)!;
    card.joined = `${MONTHS.find((x) => x.toLowerCase() === m[1].toLowerCase())} ${m[2]}`;
    const rest = lines[rowAt].replace(m[0], "").replace(/[^A-Za-z -]/g, "").trim();
    if (rest.length >= 4) card.listens = rest[0].toUpperCase() + rest.slice(1).toLowerCase();
  }
  return card;
}

/** "a 20-year-old Libra close to New Braunfels, United States" */
export function describeTwin(t: { sign: string; age: number | null; city: string | null; country: string }, countryName: (c: string) => string) {
  const who = t.age ? `${t.age}-year-old ${t.sign}` : t.sign;
  const where = t.city ? `close to ${t.city}, ${countryName(t.country)}` : `in ${countryName(t.country)}`;
  return `${/^[aeiou8]|^1[18]-/i.test(who) ? "an" : "a"} ${who} ${where}`;
}
