import "server-only";
import { and, eq, inArray, ne, or, sql } from "drizzle-orm";
import { customAlphabet } from "nanoid";
import { db } from "@/db";
import { blocks, entries, reveals, type SharedSong } from "@/db/schema";
import { best, classify, MIN_SCORE, type MatchResult, type Profile } from "./match";
import { shouldNotify } from "./notify";
import { matchEmail, revealEmail, sendEmail, siteUrl, welcomeEmail, type TwinSummary } from "./email";
import { countryName } from "./countries";

type Entry = typeof entries.$inferSelect;
const id = customAlphabet("abcdefghijkmnpqrstuvwxyz23456789", 10);
const secret = customAlphabet("abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789", 32);

export interface NewEntry {
  sign: string;
  country: string;
  region: string | null;
  top: { key: string; label: string };
  twinSign: string;
  twinCountry: string;
  twinRegion: string | null;
  twinTop: { key: string; label: string };
  shared: SharedSong[];
  isAdult: boolean;
  handlePlatform: "twitter" | "instagram" | null;
  handle: string | null;
  email: string | null;
}

const toProfile = (e: Entry): Profile => ({
  id: e.id,
  sign: e.sign,
  country: e.country,
  topKey: e.topKey,
  twinSign: e.twinSign,
  twinCountry: e.twinCountry,
  twinTopKey: e.twinTopKey,
  sharedKeys: e.shared.map((s) => s.key),
});

export async function createEntry(input: NewEntry): Promise<{ id: string; secret: string }> {
  const s = secret();
  const newId = id();
  const songKeys = [...new Set([input.top.key, input.twinTop.key, ...input.shared.map((x) => x.key)])];
  await db.insert(entries).values({
    id: newId,
    secret: s,
    sign: input.sign,
    country: input.country,
    region: input.region,
    topKey: input.top.key,
    topLabel: input.top.label,
    twinSign: input.twinSign,
    twinCountry: input.twinCountry,
    twinRegion: input.twinRegion,
    twinTopKey: input.twinTop.key,
    twinTopLabel: input.twinTop.label,
    shared: input.shared,
    songKeys,
    isAdult: input.isAdult,
    handlePlatform: input.isAdult ? input.handlePlatform : null,
    handle: input.isAdult ? input.handle : null,
    email: input.email,
  });
  return { id: newId, secret: s };
}

export const getBySecret = async (s: string) =>
  (await db.select().from(entries).where(eq(entries.secret, s)).limit(1))[0] ?? null;

export const getById = async (entryId: string) =>
  (await db.select().from(entries).where(eq(entries.id, entryId)).limit(1))[0] ?? null;

async function blockedIds(meId: string): Promise<Set<string>> {
  const rows = await db
    .select()
    .from(blocks)
    .where(or(eq(blocks.fromId, meId), eq(blocks.toId, meId)));
  return new Set(rows.map((r) => (r.fromId === meId ? r.toId : r.fromId)));
}

async function candidates(me: Entry): Promise<Entry[]> {
  return db
    .select()
    .from(entries)
    .where(
      and(
        ne(entries.id, me.id),
        or(
          sql`${entries.songKeys} && ${sql.param(me.songKeys)}::text[]`,
          and(eq(entries.sign, me.twinSign), eq(entries.country, me.twinCountry)),
          and(eq(entries.twinSign, me.sign), eq(entries.twinCountry, me.country)),
        ),
      ),
    )
    .limit(500);
}

export interface TwinView {
  id: string;
  sign: string;
  country: string;
  region: string | null;
  topLabel: string;
  sharedLabels: string[];
  result: MatchResult;
  iRevealed: boolean;
  theyRevealed: boolean;
  canReveal: boolean;
  handle: { platform: string; handle: string } | null;
}

function view(me: Entry, other: Entry, out: Set<string>, inc: Set<string>, result?: MatchResult): TwinView {
  const r = result ?? classify(toProfile(me), toProfile(other));
  const labels = new Map(me.shared.map((s) => [s.key, s.label]));
  const iRevealed = out.has(other.id);
  const theyRevealed = inc.has(other.id);
  const mutual = iRevealed && theyRevealed && me.isAdult && other.isAdult;
  return {
    id: other.id,
    sign: other.sign,
    country: other.country,
    region: other.region,
    topLabel: other.topLabel,
    sharedLabels: r.sharedKeys.map((k) => labels.get(k) ?? k),
    result: r,
    iRevealed,
    theyRevealed,
    canReveal: me.isAdult && other.isAdult,
    handle: mutual && other.handle ? { platform: other.handlePlatform ?? "twitter", handle: other.handle } : null,
  };
}

export async function getDashboard(s: string) {
  const me = await getBySecret(s);
  if (!me) return null;
  const [blocked, outRows, inRows, cands] = await Promise.all([
    blockedIds(me.id),
    db.select().from(reveals).where(eq(reveals.fromId, me.id)),
    db.select().from(reveals).where(eq(reveals.toId, me.id)),
    candidates(me),
  ]);
  const out = new Set(outRows.map((r) => r.toId).filter((x) => !blocked.has(x)));
  const inc = new Set(inRows.map((r) => r.fromId).filter((x) => !blocked.has(x)));

  // Anyone involved in a reveal (either direction) must be loadable even if outside the prefilter.
  const known = new Map(cands.map((c) => [c.id, c]));
  const missing = [...new Set([...out, ...inc])].filter((x) => !known.has(x));
  if (missing.length) for (const e of await db.select().from(entries).where(inArray(entries.id, missing))) known.set(e.id, e);

  const twins: TwinView[] = [];
  const shown = new Set<string>();
  // 1) people I've already reached out to stay pinned
  for (const x of out) {
    const e = known.get(x);
    if (e) { twins.push(view(me, e, out, inc)); shown.add(x); }
  }
  // 2) the best computed twin — always if nothing pinned, or if it's an exact/likely twin
  const b = best(toProfile(me), [...known.values()].map(toProfile), blocked);
  if (b && !shown.has(b.profile.id) && (twins.length === 0 || b.result.kind !== "closest")) {
    twins.unshift(view(me, known.get(b.profile.id)!, out, inc, b.result));
    shown.add(b.profile.id);
  }
  // 3) incoming requests not already shown
  const requests = [...inc].filter((x) => !shown.has(x) && known.has(x)).map((x) => view(me, known.get(x)!, out, inc));

  return { me, twins, requests };
}

export async function reveal(s: string, targetId: string): Promise<string | null> {
  const me = await getBySecret(s);
  const other = await getById(targetId);
  if (!me || !other || me.id === other.id) return "Not found";
  if (!me.isAdult || !other.isAdult) return "Reveal is 18+ only";
  if ((await blockedIds(me.id)).has(other.id)) return "Not available";
  const theyAsked = (
    await db.select().from(reveals).where(and(eq(reveals.fromId, other.id), eq(reveals.toId, me.id)))
  ).length > 0;
  if (!theyAsked && classify(toProfile(me), toProfile(other)).score < MIN_SCORE) return "Not a match";
  await db.insert(reveals).values({ fromId: me.id, toId: other.id }).onConflictDoNothing();
  return null;
}

export async function block(s: string, targetId: string) {
  const me = await getBySecret(s);
  if (!me || !(await getById(targetId))) return;
  await db.insert(blocks).values({ fromId: me.id, toId: targetId }).onConflictDoNothing();
  await db
    .delete(reveals)
    .where(
      or(
        and(eq(reveals.fromId, me.id), eq(reveals.toId, targetId)),
        and(eq(reveals.fromId, targetId), eq(reveals.toId, me.id)),
      ),
    );
}

export async function deleteEntry(s: string) {
  await db.delete(entries).where(eq(entries.secret, s));
}

// ---------------------------------------------------------------- notifications

const pageLink = (e: Entry) => `${siteUrl()}/me/${e.secret}`;
const summary = (other: Entry, r: MatchResult): TwinSummary => ({
  kind: r.kind,
  score: r.score,
  who: `A ${other.sign} in ${other.region ? `${other.region}, ` : ""}${countryName(other.country)}`,
  topLabel: other.topLabel,
});

async function markNotified(e: Entry, matchId: string, score: number) {
  await db.update(entries).set({ notifiedMatchId: matchId, notifiedScore: score, notifiedAt: new Date() }).where(eq(entries.id, e.id));
}

/**
 * After a new entry: email its owner their private link (and their best twin so far), then tell
 * everyone the new entry is an exact, likely or clearly closer twin for. At most 50 emails a signup.
 */
export async function notifyAfterCreate(entryId: string) {
  const me = await getById(entryId);
  if (!me) return;
  const [cands, blocked] = await Promise.all([candidates(me), blockedIds(me.id)]);
  const open = cands.filter((c) => !blocked.has(c.id));

  if (me.email) {
    const b = best(toProfile(me), open.map(toProfile));
    const other = b && open.find((c) => c.id === b.profile.id);
    await sendEmail(welcomeEmail(me.email, pageLink(me), other ? summary(other, b.result) : null));
    if (other) await markNotified(me, other.id, b.result.score);
  }

  const now = new Date();
  const toTell = open
    .filter((c) => c.email)
    .map((c) => ({ c, r: classify(toProfile(c), toProfile(me)) }))
    .filter(({ c, r }) => r.score >= MIN_SCORE && shouldNotify({ matchId: c.notifiedMatchId, score: c.notifiedScore, at: c.notifiedAt }, me.id, r, now))
    .sort((a, b) => b.r.score - a.r.score)
    .slice(0, 50);
  for (const { c, r } of toTell) {
    if (await sendEmail(matchEmail(c.email!, pageLink(c), summary(me, r)))) await markNotified(c, me.id, r.score);
  }
}

/** After `fromSecret` pressed Reveal on `toId`: tell the other side (and both, once it is mutual). */
export async function notifyReveal(fromSecret: string, toId: string) {
  const me = await getBySecret(fromSecret);
  const other = await getById(toId);
  if (!me || !other) return;
  const back = (await db.select().from(reveals).where(and(eq(reveals.fromId, other.id), eq(reveals.toId, me.id)))).length > 0;
  if (other.email) await sendEmail(revealEmail(other.email, pageLink(other), back));
  if (back && me.email) await sendEmail(revealEmail(me.email, pageLink(me), true));
}

export async function setEmail(s: string, email: string | null) {
  await db.update(entries).set({ email }).where(eq(entries.secret, s));
}
