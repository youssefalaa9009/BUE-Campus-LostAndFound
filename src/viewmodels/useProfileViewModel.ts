import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import {
  getAppSettings,
  getCurrentUser,
  getNotificationSettings,
  NotificationSettingKey,
  setNotificationSetting,
  signIn,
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
      setUser(getCurrentUser());
      setSettings(getNotificationSettings());
    }, [])
  );

  function toggleSetting(key: NotificationSettingKey, value: boolean) {
    setNotificationSetting(key, value);
    setSettings(getNotificationSettings());
  }

  function handleSignOut() {
    signOut();
    setUser(null);
    setHelpOpen(false);
  }

  function handleSignIn() {
    signIn();
    setUser(getCurrentUser());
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
