import { MyItem } from "@/models/myItem";
import { findLocation } from "@/constants/locations";
import { getCurrentUserId } from "@/services/authService";
import { getMyPosts, setItemReturned } from "@/services/itemsService";
import { loadItems, markItemReturned, saveItems, StoredItem } from "@/utils/lostFoundData";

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

let lastItems: MyItem[] = [];

function toStored(item: MyItem, index: number): StoredItem {
  return { id: index, title: item.title, subtitle: item.subtitle, icon: item.icon, status: item.status, step: item.step, note: item.note };
}

function fromStored(item: StoredItem): MyItem {
  const stage = item.step === 4 ? "returned" : item.step === 3 ? "claimed" : "open";
  return { ...item, id: String(item.id), stage, isOwner: false };
}

// my posts and the items i claimed, loaded from supabase. a copy is saved on the phone,
// so the list still shows without internet - youssef241784
export async function loadMyItems(): Promise<MyItem[]> {
  const userId = await getCurrentUserId();
  if (!userId) return [];

  try {
    const list = await loadFromSupabase(userId);
    lastItems = list;
    saveItems(list.map(toStored)).catch((error) => console.log(error));
    return list;
  } catch (error) {
    console.log(error);
    const saved = await loadItems([]);
    return saved.map(fromStored);
  }
}

async function loadFromSupabase(userId: string): Promise<MyItem[]> {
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

// saves returned in supabase, then updates the copy on the phone too - youssef241784
export async function markReturned(id: string) {
  await setItemReturned(id);
  const title = lastItems.find((item) => item.id === id)?.title;
  if (title) {
    const saved = await loadItems([]);
    await saveItems(markItemReturned(saved, title));
  }
}
