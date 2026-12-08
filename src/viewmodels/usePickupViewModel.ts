import { useEffect, useRef, useState } from "react";
import { Share } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useCameraPermissions } from "expo-camera";
import { markReturned } from "@/services/myItemsService";
import { getCurrentUserId } from "@/services/authService";
import { getItem, getUserName, setPickupCode as savePickupCode } from "@/services/itemsService";
import { goBackOrHome } from "@/viewmodels/tabNavigation";

type Role = "Owner" | "Finder";

const CODE_VALID_SECONDS = 14 * 60 + 52;
const QR_PREFIX = "BUE-LOST-FOUND-PICKUP-";

function newCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function usePickupViewModel() {
  const { itemId } = useLocalSearchParams<{ itemId?: string }>();
  const [itemTitle, setItemTitle] = useState("your item");
  const [otherName, setOtherName] = useState("the finder");
  const [selectedRole, setSelectedRole] = useState<Role>("Owner");
  const [pickupCode, setPickupCode] = useState("4821");
  const [secondsLeft, setSecondsLeft] = useState(CODE_VALID_SECONDS);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [error, setError] = useState("");
  const [returned, setReturned] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const handlingScan = useRef(false);

  const expired = secondsLeft <= 0;

  // loads the item's real pickup code, the owner shows it and the finder scans it - youssef241784
  useEffect(() => {
    if (!itemId) return;
    Promise.all([getItem(itemId), getCurrentUserId()])
      .then(async ([item, me]) => {
        setItemTitle(item.name);
        if (item.pickupCode) setPickupCode(item.pickupCode);
        if (item.status === "returned") setReturned(true);
        const isFinder = item.reporterId === me;
        setSelectedRole(isFinder ? "Finder" : "Owner");
        if (item.claimantId) setOtherName(await getUserName(isFinder ? item.claimantId : item.reporterId));
      })
      .catch((error) => console.log(error));
  }, [itemId]);

  useEffect(() => {
    if (returned) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [returned, pickupCode]);

  function selectRole(role: Role) {
    setSelectedRole(role);
    setError("");
    setManualOpen(false);
    setManualCode("");
  }

  function regenerateCode() {
    const code = newCode();
    setPickupCode(code);
    setSecondsLeft(CODE_VALID_SECONDS);
    setError("");
    if (itemId) savePickupCode(itemId, code).catch((error) => console.log(error));
  }

  function completeReturn() {
    setReturned(true);
    if (itemId) markReturned(itemId).catch((error) => console.log(error));
  }

  function verify(code: string) {
    if (expired) {
      setError("This code has expired. Ask the owner to make a new one.");
      return false;
    }
    if (code.trim() !== pickupCode) {
      setError("That code doesn't match. Check it with the owner and try again.");
      return false;
    }
    completeReturn();
    return true;
  }

  function onBarcodeScanned({ data }: { data: string }) {
    if (handlingScan.current || returned) return;
    handlingScan.current = true;
    const code = data.startsWith(QR_PREFIX) ? data.slice(QR_PREFIX.length) : "";
    if (!verify(code)) {
      // Give the finder a moment to read the error before scanning again.
      setTimeout(() => {
        handlingScan.current = false;
      }, 2000);
    }
  }

  function submitManualCode() {
    verify(manualCode);
  }

  async function shareCode() {
    try {
      await Share.share({
        message: `My BUE Lost & Found pickup code for "${itemTitle}" is ${pickupCode}. It works once.`,
      });
    } catch {
      setError("Couldn't open the share sheet. Read the code out instead.");
    }
  }

  const isOwner = selectedRole === "Owner";

  return {
    selectedRole,
    selectRole,
    isOwner,
    description: isOwner
      ? `Show this code to ${otherName} when you meet. Once it's scanned, ${itemTitle} is marked as returned.`
      : "Scan the owner's code. Hand the item over only after you see the confirmation.",
    steps: isOwner
      ? [`Meet ${otherName} at the agreed place`, `Let ${otherName} scan your code`, "Check your item before you leave"]
      : ["Meet the owner at the agreed place", "Scan their code or enter it manually", "Hand over the item once confirmed"],

    pickupCode,
    qrValue: `${QR_PREFIX}${pickupCode}`,
    expired,
    expiryLabel: expired ? "Code expired" : `Valid for ${formatTime(secondsLeft)} · works once`,
    regenerateCode,
    shareCode,

    hasCameraPermission: permission?.granted ?? false,
    canAskCameraPermission: permission?.canAskAgain ?? true,
    requestCameraPermission: requestPermission,
    onBarcodeScanned,

    manualOpen,
    openManual: () => {
      setManualOpen(true);
      setError("");
    },
    manualCode,
    setManualCode: (text: string) => {
      setManualCode(text.replace(/[^0-9]/g, "").slice(0, 4));
      setError("");
    },
    submitManualCode,
    simulateScan: () => onBarcodeScanned({ data: `${QR_PREFIX}${pickupCode}` }),
    error,

    returned,
    backToHome: () => router.replace("/Homescreen"),
    goBack: goBackOrHome,
  };
}
