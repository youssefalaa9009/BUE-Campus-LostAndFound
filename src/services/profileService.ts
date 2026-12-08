export type NotificationSettingKey = "matchAlerts" | "messages" | "newItems";

export type UserProfile = {
  name: string;
  faculty: string;
  role: string;
  verified: boolean;
  stats: { itemsFound: number; returnedToOwners: number; gotBack: number };
};

// Stand-in for the account that signs in. Replace with the real
// account from the sign-in flow once authentication exists.
const DEMO_ACCOUNT: UserProfile = {
  name: "Youssef",
  faculty: "Informatics & CS",
  role: "Student",
  verified: true,
  stats: { itemsFound: 5, returnedToOwners: 3, gotBack: 1 },
};

let currentUser: UserProfile | null = DEMO_ACCOUNT;

let settings: Record<NotificationSettingKey, boolean> = {
  matchAlerts: true,
  messages: true,
  newItems: false,
};

const language = "English";
const draftsWaiting = 1;

export function getCurrentUser(): UserProfile | null {
  return currentUser;
}

export function signIn() {
  currentUser = DEMO_ACCOUNT;
}

export function signOut() {
  currentUser = null;
}

export function getNotificationSettings(): Record<NotificationSettingKey, boolean> {
  return settings;
}

export function setNotificationSetting(key: NotificationSettingKey, value: boolean) {
  settings = { ...settings, [key]: value };
}

export function getAppSettings() {
  return { language, draftsWaiting };
}
