import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import {
  getAppSettings,
  getCurrentUser,
  getNotificationSettings,
  loadProfile,
  NotificationSettingKey,
  setNotificationSetting,
  signOut,
} from "@/services/profileService";
import { goToTab } from "@/viewmodels/tabNavigation";

const NOTIFICATION_ROWS: { key: NotificationSettingKey; title: string; subtitle: string }[] = [
  { key: "matchAlerts", title: "Match alerts", subtitle: "When a found item looks like yours" },
  { key: "messages", title: "Messages", subtitle: "Replies from finders and owners" },
  { key: "newItems", title: "New items on campus", subtitle: "Every new post. Can be frequent." },
];

export function useProfileViewModel() {
  const [user, setUser] = useState(getCurrentUser());
  const [settings, setSettings] = useState(getNotificationSettings());
  const [helpOpen, setHelpOpen] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setSettings(getNotificationSettings());
      // the real account and stats come from supabase - youssef241784
      loadProfile()
        .then(setUser)
        .catch((error) => console.log(error));
    }, [])
  );

  function toggleSetting(key: NotificationSettingKey, value: boolean) {
    setNotificationSetting(key, value);
    setSettings(getNotificationSettings());
  }

  async function handleSignOut() {
    await signOut();
    setUser(null);
    setHelpOpen(false);
    router.replace("/login");
  }

  function handleSignIn() {
    router.replace("/login");
  }

  const { language, draftsWaiting } = getAppSettings();

  return {
    user,
    initial: user ? user.name.charAt(0).toUpperCase() : "",
    subtitle: user ? `${user.faculty} · ${user.role}` : "",
    stats: user
      ? [
          { value: user.stats.itemsFound, label: "Items found" },
          { value: user.stats.returnedToOwners, label: "Returned to owners" },
          { value: user.stats.gotBack, label: "Got back" },
        ]
      : [],

    notificationRows: NOTIFICATION_ROWS.map((row) => ({ ...row, enabled: settings[row.key] })),
    toggleSetting,

    language,
    draftsLabel: draftsWaiting === 0 ? "None" : `${draftsWaiting} waiting to upload`,

    helpOpen,
    toggleHelp: () => setHelpOpen((open) => !open),

    signOut: handleSignOut,
    signIn: handleSignIn,
    goToTab,
  };
}
