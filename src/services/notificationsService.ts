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
  reasons: string[];
  time: string;
};

const alerts = ["White earphones case", "Black umbrella"];

let match: PossibleMatch | null = {
  alertText: "Lost near lecture halls, Monday",
  foundText: "Found in lecture hall B, today",
  foundItemTitle: "White earphones",
  reasons: ["Same category", "Same building", "Same colour"],
  time: "8 min ago",
};

const earlier: EarlierNotification[] = [
  { id: "1", type: "check", message: "Your claim for the calculator was confirmed. Your pickup code is 7310.", when: "Yesterday, 14:05" },
  { id: "2", type: "security", message: "The owner of the ID card answered your security question correctly.", when: "Yesterday, 11:20" },
  { id: "3", type: "location", message: "New item found near you: black umbrella, Main building.", when: "Mon, 09:48" },
  { id: "4", type: "reminder", message: "Your water bottle alert ends in 3 days. Keep it on?", when: "Sun, 18:30" },
];

let unread = true;

export function getAlerts(): string[] {
  return alerts;
}

export function getPossibleMatch(): PossibleMatch | null {
  return match;
}

export function dismissMatch() {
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
