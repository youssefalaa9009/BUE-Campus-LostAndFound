import { FoundItem, isPossibleMatch, LostAlert, matchReasons, matchScore } from "@/domain/rules/matchScore";
import { findLocation } from "@/constants/locations";
import { getCurrentUserId } from "@/services/authService";
import { getFoundItems, getMyPosts } from "@/services/itemsService";

export type EarlierNotificationType = "check" | "security" | "location" | "reminder";

export type EarlierNotification = {
  id: string;
  type: EarlierNotificationType;
  message: string;
  when: string;
};

export type PossibleMatch = {
  alertText: string;
  foundText: string;
  foundItemTitle: string;
  foundItemId: string;
  lostItemTitle: string;
  reasons: string[];
  time: string;
};

const DAY = 24 * 60 * 60 * 1000;

let alerts: string[] = [];
let match: PossibleMatch | null = null;
let earlier: EarlierNotification[] = [];
let unread = false;
let dismissedIds: string[] = [];

function dayLabel(date: Date) {
  return date.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
}

function minutesAgo(date: Date) {
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return hours < 24 ? `${hours} h ago` : `${Math.floor(hours / 24)} days ago`;
}

// builds the notifications from supabase: my lost items are compared with recent
// found items using matchScore, and my claims and returns become the earlier list - youssef241784
export async function loadNotifications() {
  const userId = await getCurrentUserId();
  if (!userId) return;

  const [myPosts, found] = await Promise.all([getMyPosts(userId), getFoundItems(30)]);
  const myLost = myPosts.filter((item) => item.mode === "lost" && item.status === "open");
  const myIds = myPosts.map((item) => item.id);
  alerts = myLost.map((item) => item.name);

  let best: PossibleMatch | null = null;
  let bestScore = 0;
  for (const lostItem of myLost) {
    const alert: LostAlert = { category: lostItem.category, building: lostItem.locationId, lostAt: lostItem.happenedAt };
    for (const foundItem of found) {
      // skip items the user said are not theirs, and found items they posted themselves - youssef241784
      if (dismissedIds.includes(foundItem.id) || myIds.includes(foundItem.id)) continue;
      const candidate: FoundItem = { category: foundItem.category, building: foundItem.locationId, foundAt: foundItem.happenedAt };
      const score = matchScore(alert, candidate);
      if (isPossibleMatch(alert, candidate) && score > bestScore) {
        bestScore = score;
        best = {
          alertText: `Lost at ${findLocation(lostItem.locationId)?.name ?? "campus"}, ${dayLabel(lostItem.happenedAt)}`,
          foundText: `Found at ${findLocation(foundItem.locationId)?.name ?? "campus"}, ${dayLabel(foundItem.happenedAt)}`,
          foundItemTitle: foundItem.name,
          foundItemId: foundItem.id,
          lostItemTitle: lostItem.name,
          reasons: matchReasons(alert, candidate),
          time: minutesAgo(foundItem.happenedAt),
        };
      }
    }
  }
  match = best;

  earlier = myPosts.flatMap((item): EarlierNotification[] => {
    const when = dayLabel(item.happenedAt);
    if (item.status === "returned") return [{ id: item.id, type: "check", message: `${item.name} was marked as returned.`, when }];
    if (item.status === "claimed" && item.claimantId === userId) {
      return [{ id: item.id, type: "check", message: `Your claim for ${item.name} was confirmed. Your pickup code is ${item.pickupCode}.`, when }];
    }
    if (item.status === "claimed") return [{ id: item.id, type: "security", message: `The owner of ${item.name} answered your security question correctly.`, when }];
    return [];
  });

  unread = match !== null || earlier.length > 0;
}

export function getAlerts(): string[] {
  return alerts;
}

export function getPossibleMatch(): PossibleMatch | null {
  return match;
}

export function dismissMatch() {
  if (match) dismissedIds = [...dismissedIds, match.foundItemId];
  match = null;
}

export function getEarlierNotifications(): EarlierNotification[] {
  return earlier;
}

export function hasUnread(): boolean {
  return unread;
}

export function markAllRead() {
  unread = false;
}
