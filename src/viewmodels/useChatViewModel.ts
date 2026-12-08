import { useEffect, useState } from "react";
import { getCurrentUserId } from "@/services/authService";
import { getItem, getUserName } from "@/services/itemsService";
import { Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { markReturned } from "@/services/myItemsService";
import { loadMessages, saveMessages } from "@/utils/lostFoundData";
import { getMessages, sendMessage as sendToSupabase } from "@/services/chatService";

type Message = {
  id: string;
  text: string;
  mine: boolean;
  time: string;
};

const QUICK_REPLIES = ["On my way", "Running 5 min late", "Can we meet at 3:30?"];

const FIRST_MESSAGES: Message[] = [];

export function useChatViewModel() {
  const { showCode, itemId, title } = useLocalSearchParams<{ showCode?: string; itemId?: string; title?: string }>();
  const [messages, setMessages] = useState<Message[]>(FIRST_MESSAGES);
  const [draft, setDraft] = useState("");
  const [pickupCodeVisible, setPickupCodeVisible] = useState(showCode === "1");
  const [otherName, setOtherName] = useState("Finder");

  // shows the real name of the other student in this item's chat - youssef241784
  useEffect(() => {
    if (!itemId) return;
    Promise.all([getItem(itemId), getCurrentUserId()])
      .then(async ([item, me]) => {
        const otherId = item.reporterId === me ? item.claimantId : item.reporterId;
        if (otherId) setOtherName(await getUserName(otherId));
      })
      .catch((error) => console.log(error));
  }, [itemId]);

  // messages come from supabase and refresh every 4 seconds, a copy is kept on the phone
  // so the last chat still shows without internet - youssef241784
  async function refresh() {
    if (!itemId) return;
    try {
      const loaded = await getMessages(itemId);
      setMessages(loaded);
      saveMessages(loaded.map((m, i) => ({ id: i, text: m.text, mine: m.mine, time: m.time }))).catch((error) => console.log(error));
    } catch (error) {
      console.log(error);
      const saved = await loadMessages([]);
      setMessages(saved.map((m) => ({ ...m, id: String(m.id) })));
    }
  }

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 4000);
    return () => clearInterval(timer);
  }, [itemId]);

  async function sendMessage(text = draft) {
    const clean = text.trim();
    if (!clean || !itemId) return;
    setDraft("");
    try {
      await sendToSupabase(itemId, clean);
      await refresh();
    } catch (error) {
      console.log(error);
      setDraft(clean);
      Alert.alert("Message not sent", "Check your internet and try again.");
    }
  }

  // the chat now knows which item it is about, so returned is saved in supabase - youssef241784
  async function confirmReturned() {
    setPickupCodeVisible(false);
    if (!itemId) return;
    try {
      await markReturned(itemId);
      Alert.alert("Marked as returned", "Your item status has been updated.");
    } catch (error) {
      console.log(error);
      Alert.alert("Couldn't update the item", "Check your internet and try again.");
    }
  }

  function showPickupLocation() {
    Alert.alert("Pickup location", "Food court, counter 3 · Today, 3:30 PM", [
      { text: "Open map", onPress: () => router.push("/campusMap") },
      { text: "OK" },
    ]);
  }

  function shareLocation() {
    Alert.alert("Share location", "Pickup location: Food court, counter 3.");
  }

  return {
    itemTitle: title ?? "Your item",
    otherName,
    otherInitial: otherName.charAt(0).toUpperCase(),
    quickReplies: QUICK_REPLIES,
    messages,
    draft,
    setDraft,
    sendMessage,
    pickupCodeVisible,
    openPickupCode: () => setPickupCodeVisible(true),
    openPickup: () => router.push({ pathname: "/QRCodeScan", params: { itemId } }),
    closePickupCode: () => setPickupCodeVisible(false),
    confirmReturned,
    showPickupLocation,
    shareLocation,
    goBack: () => router.back(),
  };
}
