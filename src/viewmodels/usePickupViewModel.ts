import { useEffect, useRef, useState } from "react";
import { Share } from "react-native";
import { router } from "expo-router";
import { useCameraPermissions } from "expo-camera";
import { markReturned } from "@/services/myItemsService";
import { goBackOrHome } from "@/viewmodels/tabNavigation";

type Role = "Owner" | "Finder";

const ITEM_TITLE = "Car keys, blue tag";
const FINDER_NAME = "Nour";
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
    setPickupCode(newCode());
    setSecondsLeft(CODE_VALID_SECONDS);
    setError("");
  }

  function completeReturn() {
    markReturned(ITEM_TITLE);
    setReturned(true);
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
        message: `My BUE Lost & Found pickup code for "${ITEM_TITLE}" is ${pickupCode}. It works once.`,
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
      ? `Show this code to ${FINDER_NAME} when you meet. Once it's scanned, your keys are marked as returned.`
      : "Scan the owner's code. Hand the item over only after you see the confirmation.",
    steps: isOwner
      ? [`Meet ${FINDER_NAME} at the agreed place`, `Let ${FINDER_NAME} scan your code`, "Check your keys before you leave"]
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
