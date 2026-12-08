import { supabase } from "@/services/supabase";
import { getCurrentUserId, signOut as authSignOut } from "@/services/authService";

export type NotificationSettingKey = "matchAlerts" | "messages" | "newItems";

export type UserProfile = {
  name: string;
  faculty: string;
  role: string;
  verified: boolean;
  stats: { itemsFound: number; returnedToOwners: number; gotBack: number };
};

let currentUser: UserProfile | null = null;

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

// loads the logged-in user from supabase, the stats are counted from their own posts - youssef241784
export async function loadProfile(): Promise<UserProfile | null> {
  const userId = await getCurrentUserId();
  if (!userId) {
    currentUser = null;
    return null;
  }

  const { data: user, error } = await supabase.from("users").select("name, email").eq("id", userId).single();
  if (error) throw error;

  const { data: posts, error: postsError } = await supabase.from("items").select("type, status").eq("reporter_id", userId);
  if (postsError) throw postsError;

  currentUser = {
    name: user.name,
    faculty: user.email,
    role: "Student",
    verified: user.email.endsWith("@bue.edu.eg"),
    stats: {
      itemsFound: posts.filter((p) => p.type === "found").length,
      returnedToOwners: posts.filter((p) => p.type === "found" && p.status === "returned").length,
      gotBack: posts.filter((p) => p.type === "lost" && p.status === "returned").length,
    },
  };
  return currentUser;
}

export async function signOut() {
  await authSignOut();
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
