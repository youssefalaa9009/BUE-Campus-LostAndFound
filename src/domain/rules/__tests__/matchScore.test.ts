import { ALERT_THRESHOLD, FoundItem, LostAlert, matchScore } from "@/domain/rules/matchScore";

// matchScore decides whether the Notifications screen shows a "Possible match"
// card for a lost-item alert.

const DAY = 24 * 60 * 60 * 1000;
const monday = new Date("2026-12-07T10:00:00Z");

const lostEarphones: LostAlert = { category: "earphones", building: "D", lostAt: monday };

test("same category, same building, within 3 days scores above the alert threshold; a different category scores 0", () => {
  const foundEarphones: FoundItem = {
    category: "earphones",
    building: "D",
    foundAt: new Date(monday.getTime() + 2 * DAY),
  };
  const foundUmbrella: FoundItem = { ...foundEarphones, category: "umbrella" };

  expect(matchScore(lostEarphones, foundEarphones)).toBeGreaterThanOrEqual(ALERT_THRESHOLD);
  expect(matchScore(lostEarphones, foundUmbrella)).toBe(0);
});
