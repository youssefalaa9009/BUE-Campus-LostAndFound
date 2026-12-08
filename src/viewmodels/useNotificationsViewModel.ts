import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import {
  dismissMatch,
  getAlerts,
  getEarlierNotifications,
  getPossibleMatch,
  hasUnread,
  loadNotifications,
  markAllRead,
} from "@/services/notificationsService";
import { goBackOrHome } from "@/viewmodels/tabNavigation";

export function useNotificationsViewModel() {
  const [match, setMatch] = useState(getPossibleMatch());
  const [unread, setUnread] = useState(hasUnread());

  useFocusEffect(
    useCallback(() => {
      loadNotifications()
        .then(() => {
          setMatch(getPossibleMatch());
          setUnread(hasUnread());
        })
        .catch((error) => console.log(error));
    }, [])
  );

  function markAllAsRead() {
    markAllRead();
    setUnread(false);
  }

  function notMine() {
    dismissMatch();
    setMatch(null);
  }

  function viewMatchedItem() {
    if (!match) return;
    router.push({ pathname: "/itemDetails", params: { id: match.foundItemId } });
  }

  return {
    alerts: getAlerts(),
    earlier: getEarlierNotifications(),
    match,
    unread,
    markAllAsRead,
    newAlert: () => router.push("/reportItem"),
    notMine,
    viewMatchedItem,
    goBack: goBackOrHome,
  };
}
