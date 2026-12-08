import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { CATEGORIES } from "@/constants/categories";
import { ChatSummary, getMyChats } from "@/services/chatService";
import { goBackOrHome } from "@/viewmodels/tabNavigation";

export function useChatsViewModel() {
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  async function loadChats() {
    setLoading(true);
    setLoadError(false);
    try {
      setChats(await getMyChats());
    } catch (error) {
      console.log(error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadChats();
    }, [])
  );

  return {
    loading,
    loadError,
    retry: loadChats,
    empty: !loading && !loadError && chats.length === 0,
    chats: chats.map((chat) => ({
      ...chat,
      icon: (CATEGORIES.find((c) => c.id === chat.category) ?? CATEGORIES[CATEGORIES.length - 1]).icon,
    })),
    openChat: (itemId: string, title: string) => router.push({ pathname: "/chat", params: { itemId, title } }),
    goBack: goBackOrHome,
  };
}
