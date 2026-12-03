import type { MatchResult } from "./match";

export interface NotifyState {
  matchId: string | null;
  score: number;
  at: Date | null;
}

/** Lowest score worth an email for a "closest" twin, and how much closer a new one must be. */
export const CLOSEST_MIN = 40;
export const CLOSER_BY = 10;
export const CLOSEST_COOLDOWN_MS = 12 * 60 * 60 * 1000;

/**
 * Should we email someone that `candidateId` (scored `result` from their side) just signed up?
 * Exact and likely twins are always worth one email; a closest twin only when it is clearly
 * closer than the last one we told them about, and not more than once every 12 hours.
 */
export function shouldNotify(prev: NotifyState, candidateId: string, result: MatchResult, now = new Date()): boolean {
  if (prev.matchId === candidateId) return false;
  if (result.kind !== "closest") return result.score > prev.score || prev.score < 95;
  if (result.score < CLOSEST_MIN) return false;
  if (result.score < prev.score + CLOSER_BY) return false;
  if (prev.at && now.getTime() - prev.at.getTime() < CLOSEST_COOLDOWN_MS) return false;
  return true;
}
