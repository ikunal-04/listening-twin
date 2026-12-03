import { describe, expect, it } from "vitest";
import { shouldNotify, type NotifyState } from "./notify";
import type { MatchResult } from "./match";

const none: NotifyState = { matchId: null, score: 0, at: null };
const r = (kind: MatchResult["kind"], score: number): MatchResult => ({ kind, score, sharedKeys: [] });
const now = new Date("2026-12-03T12:00:00Z");
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600_000);

describe("shouldNotify", () => {
  it("always tells someone about an exact or likely twin the first time", () => {
    expect(shouldNotify(none, "b", r("exact", 100), now)).toBe(true);
    expect(shouldNotify({ matchId: "c", score: 78, at: hoursAgo(1) }, "b", r("likely", 95), now)).toBe(true);
  });
  it("never repeats the same person", () => {
    expect(shouldNotify({ matchId: "b", score: 100, at: hoursAgo(48) }, "b", r("exact", 100), now)).toBe(false);
  });
  it("does not announce a second exact twin after an exact one", () => {
    expect(shouldNotify({ matchId: "c", score: 100, at: hoursAgo(48) }, "b", r("exact", 100), now)).toBe(false);
  });
  it("skips weak closest twins", () => {
    expect(shouldNotify(none, "b", r("closest", 35), now)).toBe(false);
    expect(shouldNotify(none, "b", r("closest", 45), now)).toBe(true);
  });
  it("needs a clearly closer twin, and waits 12 hours between closest emails", () => {
    expect(shouldNotify({ matchId: "c", score: 50, at: hoursAgo(24) }, "b", r("closest", 55), now)).toBe(false);
    expect(shouldNotify({ matchId: "c", score: 50, at: hoursAgo(24) }, "b", r("closest", 61), now)).toBe(true);
    expect(shouldNotify({ matchId: "c", score: 50, at: hoursAgo(2) }, "b", r("closest", 80), now)).toBe(false);
  });
});
