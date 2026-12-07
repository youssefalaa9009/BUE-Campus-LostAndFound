// Scores how likely a found item is the one described in a lost-item alert.
// Pure function: no React, no services, so it can be unit tested on its own.

export type LostAlert = {
  category: string;
  building: string;
  lostAt: Date;
  colour?: string;
};

export type FoundItem = {
  category: string;
  building: string;
  foundAt: Date;
  colour?: string;
};

export const MATCH_POINTS = {
  category: 40,
  building: 30,
  withinDays: 20,
  colour: 10,
} as const;

/** A found item needs at least this score to be shown as a "Possible match". */
export const ALERT_THRESHOLD = 85;

/** Found within this many days of the loss counts as "close in time". */
export const MATCH_WINDOW_DAYS = 3;

const DAY_MS = 24 * 60 * 60 * 1000;

function same(a: string | undefined, b: string | undefined) {
  return !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();
}

function withinWindow(lostAt: Date, foundAt: Date) {
  return Math.abs(foundAt.getTime() - lostAt.getTime()) <= MATCH_WINDOW_DAYS * DAY_MS;
}

/**
 * Returns a score from 0 to 100. A different category always scores 0,
 * because an umbrella can never be someone's earphones.
 */
export function matchScore(lost: LostAlert, found: FoundItem): number {
  if (!same(lost.category, found.category)) return 0;

  let score = MATCH_POINTS.category;
  if (same(lost.building, found.building)) score += MATCH_POINTS.building;
  if (withinWindow(lost.lostAt, found.foundAt)) score += MATCH_POINTS.withinDays;
  if (same(lost.colour, found.colour)) score += MATCH_POINTS.colour;
  return score;
}

export function isPossibleMatch(lost: LostAlert, found: FoundItem): boolean {
  return matchScore(lost, found) >= ALERT_THRESHOLD;
}

/** The reasons shown as chips on the match card, e.g. "Same building". */
export function matchReasons(lost: LostAlert, found: FoundItem): string[] {
  if (!same(lost.category, found.category)) return [];
  const reasons = ["Same category"];
  if (same(lost.building, found.building)) reasons.push("Same building");
  if (same(lost.colour, found.colour)) reasons.push("Same colour");
  return reasons;
}
