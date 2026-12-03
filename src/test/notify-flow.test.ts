import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { inArray } from "drizzle-orm";

const sent: { to: string; subject: string }[] = [];
vi.mock("@/lib/email", async (orig) => {
  const real = await orig<typeof import("@/lib/email")>();
  return { ...real, sendEmail: vi.fn(async (m: { to: string; subject: string }) => { sent.push({ to: m.to, subject: m.subject }); return true; }) };
});

const { db } = await import("@/db");
const { entries, reveals } = await import("@/db/schema");
const { createEntry, getBySecret, notifyAfterCreate, notifyReveal, reveal } = await import("@/lib/entries");
const { songKey } = await import("@/lib/normalize");
type NewEntry = import("@/lib/entries").NewEntry;

const run = process.env.DATABASE_URL ? describe : describe.skip;
const song = (t: string, a: string) => ({ key: songKey(t, a), label: `${t} — ${a}` });
const KHAT = song("Khat", "Navjot Ahuja"), SIX = song("Secrets After Six", "Band"), SAT = song("Satellite Station", "Other");
const base = (o: Partial<NewEntry>): NewEntry => ({
  sign: "Leo", country: "IN", region: null, top: KHAT, twinSign: "Libra", twinCountry: "US", twinRegion: null, twinTop: SIX,
  shared: [{ ...KHAT, plays: 58 }, { ...SAT, plays: null }], isAdult: true, handlePlatform: "twitter", handle: "h", email: null, ...o,
});

run("notifications", () => {
  const ids: string[] = [];
  beforeEach(() => { sent.length = 0; });
  afterAll(async () => { await db.delete(entries).where(inArray(entries.id, ids)); });

  it("emails the new signup their link, and the waiting twin that their twin arrived", async () => {
    const a = await createEntry(base({ email: "a@test.example" }));
    ids.push(a.id);
    await notifyAfterCreate(a.id);
    expect(sent).toEqual([{ to: "a@test.example", subject: "Your Listening Twin link" }]);

    sent.length = 0;
    const b = await createEntry(base({ sign: "Libra", country: "US", top: SIX, twinSign: "Leo", twinCountry: "IN", twinTop: KHAT, email: "b@test.example" }));
    ids.push(b.id);
    await notifyAfterCreate(b.id);
    expect(sent).toContainEqual({ to: "b@test.example", subject: "We found your Audio Twin" });
    expect(sent).toContainEqual({ to: "a@test.example", subject: "We found your Audio Twin" });
    expect((await getBySecret(a.secret))!.notifiedMatchId).toBe(b.id);

    // a second identical twin does not trigger another email for A
    sent.length = 0;
    const c = await createEntry(base({ sign: "Libra", country: "US", top: SIX, twinSign: "Leo", twinCountry: "IN", twinTop: KHAT }));
    ids.push(c.id);
    await notifyAfterCreate(c.id);
    expect(sent.find((m) => m.to === "a@test.example")).toBeUndefined();

    // reveal: the other side hears about it, then both once it is mutual
    sent.length = 0;
    expect(await reveal(a.secret, b.id)).toBeNull();
    await notifyReveal(a.secret, b.id);
    expect(sent).toEqual([{ to: "b@test.example", subject: "Your twin pressed Reveal" }]);
    sent.length = 0;
    expect(await reveal(b.secret, a.id)).toBeNull();
    await notifyReveal(b.secret, a.id);
    expect(sent.map((m) => m.to).sort()).toEqual(["a@test.example", "b@test.example"]);
    expect(sent.every((m) => m.subject.startsWith("Handles unlocked"))).toBe(true);
    await db.delete(reveals).where(inArray(reveals.fromId, ids));
  });
});
