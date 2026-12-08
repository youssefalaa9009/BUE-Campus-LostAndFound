import { useCallback, useState } from "react";
import { Alert } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { findLocation } from "@/constants/locations";
import { CATEGORIES } from "@/constants/categories";
import { ItemDetails } from "@/models/item";
import { getCurrentUserId } from "@/services/authService";
import { claimItem, getItem, getUserName } from "@/services/itemsService";

export function useItemDetailsViewModel() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [item, setItem] = useState<ItemDetails | null>(null);
  const [posterName, setPosterName] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [answerOpen, setAnswerOpen] = useState(false);
  const [answer, setAnswer] = useState("");
  const [answerError, setAnswerError] = useState("");
  const [checking, setChecking] = useState(false);

  // loads the real item every time the screen opens - youssef241784
  useFocusEffect(
    useCallback(() => {
      if (!id) return;
      setLoadError(false);
      Promise.all([getItem(id), getCurrentUserId()])
        .then(async ([loaded, me]) => {
          setItem(loaded);
          setUserId(me);
          setPosterName(await getUserName(loaded.reporterId));
        })
        .catch((error) => {
          console.log(error);
          setLoadError(true);
        });
    }, [id])
  );

  const isMine = !!item && item.reporterId === userId;

  function claim() {
    if (!item) return;
    if (item.status === "returned") {
      Alert.alert("Already returned", "This item has been marked as returned.");
    } else if (isMine) {
      if (item.status === "claimed") router.push({ pathname: "/chat", params: { itemId: item.id, title: item.name } });
      else Alert.alert("This is your post", "You can follow it from My Items.");
    } else if (item.mode === "lost") {
      router.push({ pathname: "/chat", params: { itemId: item.id, title: item.name } });
    } else if (item.status === "claimed") {
      if (item.claimantId === userId) router.push({ pathname: "/chat", params: { itemId: item.id, title: item.name } });
      else Alert.alert("Already claimed", "Someone has already proved this item is theirs.");
    } else {
      setAnswerOpen(true);
    }
  }

  // the claim only works if the answer matches the finder's security question - youssef241784
  async function submitAnswer() {
    if (!item || checking) return;
    if (answer.trim() === "") {
      setAnswerError("Type your answer first.");
      return;
    }
    setChecking(true);
    try {
      const correct = await claimItem(item.id, answer);
      if (!correct) {
        setAnswerError("That answer doesn't match. Try again.");
        return;
      }
      setAnswerOpen(false);
      Alert.alert("Claim confirmed", "You can now chat with the finder and get your pickup code.", [
        { text: "OK", onPress: () => router.push({ pathname: "/chat", params: { itemId: item.id, title: item.name } }) },
      ]);
    } catch (error) {
      console.log(error);
      setAnswerError("Couldn't check your answer. Check your internet and try again.");
    } finally {
      setChecking(false);
    }
  }

  function share() {
    Alert.alert("Share item", "Share this listing with someone who may know the owner.");
  }

  let claimLabel = "Claim this item";
  if (item?.status === "returned") claimLabel = "Item returned ✓";
  else if (item?.mode === "lost") claimLabel = "I found this";
  else if (item?.status === "claimed" && (item.claimantId === userId || isMine)) claimLabel = "Open chat";

  const place = item ? findLocation(item.locationId)?.name ?? "On campus" : "";
  const when = item
    ? `${item.happenedAt.toLocaleDateString([], { day: "numeric", month: "short" })}, ${item.happenedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
    : "";

  return {
    loading: !item && !loadError,
    loadError,
    detailTitle: item?.name ?? "",
    statusLabel: item?.mode === "lost" ? "Lost" : "Found",
    placeLabel: item?.mode === "lost" ? "Lost at" : "Found at",
    place,
    dateLabel: item?.mode === "lost" ? "Date lost" : "Date found",
    when,
    description: item?.description || "No description.",
    photo: item?.photos[0] ?? null,
    categoryIcon: (CATEGORIES.find((c) => c.id === item?.category) ?? CATEGORIES[CATEGORIES.length - 1]).icon,
    posterName,
    posterInitial: posterName.charAt(0).toUpperCase() || "?",

    claimLabel,
    claim,
    answerOpen,
    question: item?.securityQuestion ?? "",
    answer,
    setAnswer: (text: string) => {
      setAnswer(text);
      setAnswerError("");
    },
    answerError,
    checking,
    submitAnswer,
    closeAnswer: () => setAnswerOpen(false),

    share,
    goBack: () => router.back(),
  };
}
