import { MyItem } from "@/models/myItem";
import { findLocation } from "@/constants/locations";
import { getCurrentUserId } from "@/services/authService";
import { getMyPosts, setItemReturned } from "@/services/itemsService";

const ICONS: Record<string, string> = {
  "id-card": "▣",
  keys: "⚿",
  earphones: "♫",
  calculator: "▦",
  wallet: "◫",
  other: "▤",
};

// the progress bar has 4 steps: alert on, match found, verified, returned
const STEPS = { open: 1, claimed: 3, returned: 4 };

function noteFor(stage: MyItem["stage"], isOwner: boolean, mode: string) {
  if (stage === "returned") return "Item returned successfully.";
  if (stage === "claimed") return isOwner ? "Ownership confirmed. Show your pickup code." : "The owner answered correctly. Scan their pickup code.";
  return mode === "lost" ? "Waiting for a match." : "Waiting for the owner to claim it.";
}

// my posts and the items i claimed, loaded from supabase
export async function loadMyItems(): Promise<MyItem[]> {
  const userId = await getCurrentUserId();
  if (!userId) return [];

  const posts = await getMyPosts(userId);
  return posts.map((item) => {
    const isOwner = item.claimantId === userId;
    const place = findLocation(item.locationId)?.name ?? "On campus";
    const day = item.happenedAt.toLocaleDateString([], { day: "numeric", month: "short" });
    return {
      id: item.id,
      title: item.name,
      subtitle: `${item.mode === "lost" ? "Lost" : "Found"} at ${place} · ${day}`,
      icon: ICONS[item.category] ?? ICONS.other,
      status: item.mode === "lost" || isOwner ? "Lost" : "Found",
      step: STEPS[item.status] ?? 1,
      note: noteFor(item.status, isOwner, item.mode),
      stage: item.status,
      isOwner,
    };
  });
}

export async function markReturned(id: string) {
  await setItemReturned(id);
}
