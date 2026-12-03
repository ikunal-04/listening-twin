import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { entries } from "@/db/schema";
import { block, createEntry, getBySecret, getDashboard, reveal, type NewEntry } from "@/lib/entries";

const run = process.env.DATABASE_URL ? describe : describe.skip;

const base = (o: Partial<NewEntry>): NewEntry => ({
  sign: "Leo", age: 22, country: "IN", city: "Delhi", twinSign: "Libra", twinAge: 20, twinCountry: "US", twinCity: "Austin", twinListens: null, twinJoined: null,
  handlePlatform: "twitter", handle: "h", email: null, ...o,
});

run("full flow", () => {
  const secrets: string[] = [];
  let a = "", b = "", kid = "", decoy = "";
  beforeAll(async () => {
    a = (await createEntry(base({}))).secret;
    b = (await createEntry(base({ sign: "Libra", age: 20, country: "US", city: "Austin", twinSign: "Leo", twinAge: 22, twinCountry: "IN", twinCity: "Delhi", handle: "twin_handle" }))).secret;
    kid = (await createEntry(base({ sign: "Libra", country: "US", city: "Austin", twinSign: "Leo", twinAge: 22, twinCountry: "IN", twinCity: "Delhi", age: 16, handle: null, handlePlatform: null }))).secret;
    decoy = (await createEntry(base({ sign: "Aries", age: 60, country: "FR", city: null, twinSign: "Pisces", twinAge: 70, twinCountry: "JP", twinCity: null }))).secret;
    secrets.push(a, b, kid, decoy);
  });
  afterAll(async () => {
    await db.delete(entries).where(inArray(entries.secret, secrets));
  });

  it("finds the exact twin, hides handles until both reveal", async () => {
    const bId = (await getBySecret(b))!.id;
    const d = await getDashboard(a);
    expect(d!.twins[0].result.kind).toBe("exact");
    expect([bId, (await getBySecret(kid))!.id]).toContain(d!.twins[0].id);
    expect(d!.twins.every((t) => t.handle === null)).toBe(true);

    expect(await reveal(a, bId)).toBeNull();
    const aId = (await getBySecret(a))!.id;
    const db1 = await getDashboard(b);
    const fromA = [...db1!.twins, ...db1!.requests].find((t) => t.id === aId)!;
    expect(fromA.theyRevealed).toBe(true);
    expect(fromA.handle).toBeNull();

    expect(await reveal(b, aId)).toBeNull();
    const d2 = await getDashboard(a);
    expect(d2!.twins.find((t) => t.id === bId)!.handle).toEqual({ platform: "twitter", handle: "twin_handle" });
  });

  it("blocks reveal with minors and for non-matches", async () => {
    const kidId = (await getBySecret(kid))!.id;
    expect(await reveal(a, kidId)).toBe("Reveal is 18+ only");
    const decoyId = (await getBySecret(decoy))!.id;
    expect(await reveal(a, decoyId)).toBe("Not a match");
  });

  it("block removes the pair", async () => {
    const bId = (await getBySecret(b))!.id;
    await block(a, bId);
    const d = await getDashboard(a);
    expect(d!.twins.some((t) => t.id === bId)).toBe(false);
    expect(d!.requests.some((t) => t.id === bId)).toBe(false);
  });
});
