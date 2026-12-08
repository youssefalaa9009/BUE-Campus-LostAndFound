import { useEffect, useState } from "react";
import { Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { markReturned } from "@/services/myItemsService";
import { loadMessages, saveMessages } from "@/utils/lostFoundData";

type Message = {
  id: number;
  text: string;
  mine: boolean;
  time: string;
};

const ITEM_TITLE = "Car keys, blue tag";
const QUICK_REPLIES = ["On my way", "Running 5 min late", "Can we meet at 3:30?"];

const FIRST_MESSAGES: Message[] = [
  { id: 1, text: "Hi! Glad they’re yours. I’m at the food court until 4.", mine: false, time: "11:03" },
  { id: 2, text: "Thank you so much! I have a lecture until 3:15. Could we meet right after?", mine: true, time: "11:05" },
  { id: 3, text: "Sure, at the table where I found them.", mine: false, time: "11:06" },
];

export function useChatViewModel() {
  const { showCode } = useLocalSearchParams<{ showCode?: string }>();
  const [messages, setMessages] = useState<Message[]>(FIRST_MESSAGES);
  const [draft, setDraft] = useState("");
  const [pickupCodeVisible, setPickupCodeVisible] = useState(showCode === "1");

  // load the saved chat from the phone when the screen opens
  useEffect(() => {
    loadMessages(FIRST_MESSAGES)
      .then(setMessages)
      .catch((error) => console.log(error));
  }, []);

  function sendMessage(text = draft) {
    const clean = text.trim();
    if (!clean) return;
    const next = [...messages, { id: Date.now(), text: clean, mine: true, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }) }];
    setMessages(next);
    setDraft("");
    saveMessages(next).catch((error) => console.log(error));
  }

  function confirmReturned() {
    setPickupCodeVisible(false);
    markReturned(ITEM_TITLE);
    Alert.alert("Marked as returned", "Your item status has been updated.");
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
    itemTitle: ITEM_TITLE,
    quickReplies: QUICK_REPLIES,
    messages,
    draft,
    setDraft,
    sendMessage,
    pickupCodeVisible,
    openPickupCode: () => setPickupCodeVisible(true),
    openPickup: () => router.push("/QRCodeScan"),
    closePickupCode: () => setPickupCodeVisible(false),
    confirmReturned,
    showPickupLocation,
    shareLocation,
    goBack: () => router.back(),
  };
}
