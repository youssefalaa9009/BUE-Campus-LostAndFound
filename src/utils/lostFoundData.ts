
import AsyncStorage from "@react-native-async-storage/async-storage";

export const ITEMS_STORAGE_KEY = "@bue_lost_found/items_v1";
export const MESSAGES_STORAGE_KEY = "@bue_lost_found/messages_v1";

export type StoredItem = {
  id: number;
  title: string;
  subtitle: string;
  icon: string;
  status: "Lost" | "Found";
  step: number;
  note: string;
};

export type StoredMessage = {
  id: number;
  text: string;
  mine: boolean;
  time: string;
};

export async function loadItems(
  fallback: StoredItem[]
): Promise<StoredItem[]> {
  const saved = await AsyncStorage.getItem(ITEMS_STORAGE_KEY);

  if (saved === null) return fallback;

  const parsed: unknown = JSON.parse(saved);

  return Array.isArray(parsed) ? parsed : fallback;
}

export async function saveItems(items: StoredItem[]): Promise<void> {
  await AsyncStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items));
}

export async function loadMessages(
  fallback: StoredMessage[]
): Promise<StoredMessage[]> {
  const saved = await AsyncStorage.getItem(MESSAGES_STORAGE_KEY);

  if (saved === null) return fallback;

  const parsed: unknown = JSON.parse(saved);

  return Array.isArray(parsed) ? parsed : fallback;
}

export async function saveMessages(
  messages: StoredMessage[]
): Promise<void> {
  await AsyncStorage.setItem(
    MESSAGES_STORAGE_KEY,
    JSON.stringify(messages)
  );
}

export function markItemReturned(
  items: StoredItem[],
  title: string
): StoredItem[] {
  return items.map((item) =>
    item.title === title
      ? {
          ...item,
          step: 4,
          note: "Item returned successfully.",
        }
      : item
  );
}
