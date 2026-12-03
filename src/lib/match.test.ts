import { describe, expect, it } from "vitest";
import { best, classify, type Profile } from "./match";

const p = (o: Partial<Profile>): Profile => ({
  id: "x", sign: "Leo", age: 22, country: "IN", city: "Delhi",
  twinSign: "Libra", twinAge: 20, twinCountry: "US", twinCity: "New Braunfels", ...o,
});
const me = p({ id: "me" });
const twin = p({ id: "twin", sign: "Libra", age: 20, country: "US", city: "San Antonio", twinSign: "Leo", twinAge: 22, twinCountry: "IN", twinCity: "Delhi" });

describe("classify", () => {
  it("is exact when each card describes the other", () => {
    expect(classify(me, twin)).toEqual({ kind: "exact", score: 100 });
  });
  it("is likely when one card fits exactly", () => {
    expect(classify(me, { ...twin, twinSign: "Aries" })).toEqual({ kind: "likely", score: 95 });
  });
  it("scores near misses below likely", () => {
    const r = classify(me, { ...twin, age: 21, twinAge: 30 });
    expect(r.kind).toBe("closest");
    expect(r.score).toBeGreaterThan(50);
    expect(r.score).toBeLessThan(95);
  });
  it("needs the same country for the city to count", () => {
    const a = classify(me, { ...twin, age: 40, twinAge: 40 }).score;
    const b = classify(me, { ...twin, age: 40, twinAge: 40, city: "New Braunfels" }).score;
    expect(b).toBeGreaterThan(a);
  });
});

it("best picks the highest and skips strangers", () => {
  const stranger = p({ id: "s", sign: "Aries", age: 50, country: "FR", twinSign: "Pisces", twinAge: 60, twinCountry: "JP" });
  expect(best(me, [stranger, twin, me])?.profile.id).toBe("twin");
  expect(best(me, [stranger])).toBeNull();
});
