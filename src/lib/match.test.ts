import { describe, expect, it } from "vitest";
import { best, classify, type Profile } from "./match";

const me: Profile = {
  id: "me", sign: "Leo", country: "IN", topKey: "khat|navjot ahuja",
  twinSign: "Libra", twinCountry: "US", twinTopKey: "secrets after six|x",
  sharedKeys: ["khat|navjot ahuja", "satellite station|y"],
};
const twin: Profile = {
  id: "twin", sign: "Libra", country: "US", topKey: "secrets after six|x",
  twinSign: "Leo", twinCountry: "IN", twinTopKey: "khat|navjot ahuja",
  sharedKeys: ["satellite station|y", "khat|navjot ahuja"],
};

describe("classify", () => {
  it("detects exact twins", () => {
    const r = classify(me, twin);
    expect(r.kind).toBe("exact");
    expect(r.score).toBe(100);
    expect(r.sharedKeys).toHaveLength(2);
    expect(classify(twin, me).kind).toBe("exact");
  });
  it("detects likely twins when one side misdescribes", () => {
    const r = classify(me, { ...twin, twinSign: "Virgo" });
    expect(r.kind).toBe("likely");
    expect(r.score).toBe(95);
  });
  it("scores a decoy with same sign/country but no songs below threshold", () => {
    const decoy = { ...twin, id: "d", topKey: "a|b", twinTopKey: "c|d", sharedKeys: [], twinSign: "Aries" };
    const r = classify(me, decoy);
    expect(r.kind).toBe("closest");
    expect(r.score).toBeLessThan(20);
  });
  it("scores song overlap without describes", () => {
    const other = { ...twin, id: "o", sign: "Aries", twinSign: "Aries", twinTopKey: "z|z", topKey: "q|q" };
    expect(classify(me, other).score).toBe(30);
  });
});

describe("best", () => {
  it("picks the highest score and skips self + excluded", () => {
    const meh = { ...twin, id: "meh", sign: "Aries", twinSign: "Aries", twinTopKey: "z|z", topKey: "q|q" };
    expect(best(me, [me, meh, twin])?.profile.id).toBe("twin");
    expect(best(me, [me, meh, twin], new Set(["twin"]))?.profile.id).toBe("meh");
    expect(best(me, [me])).toBeNull();
  });
});
