import { supabase } from "@/services/supabase";
import { getCurrentUserId } from "@/services/authService";
import { getMyPosts } from "@/services/itemsService";

export type ChatMessage = {
  id: string;
  text: string;
  mine: boolean;
  time: string;
};

export type ChatSummary = {
  itemId: string;
  itemName: string;
  category: string;
  otherName: string;
  lastText: string;
  lastTime: string;
  sortTime: number;
};

function timeOf(date: Date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

// all messages of one item's chat, oldest first - youssef241784
export async function getMessages(itemId: string): Promise<ChatMessage[]> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("messages")
    .select("id, sender_id, text, sent_at")
    .eq("item_id", itemId)
    .order("sent_at", { ascending: true });
  if (error) throw error;

  return data.map((row: any) => ({
    id: row.id,
    text: row.text,
    mine: row.sender_id === userId,
    time: timeOf(new Date(row.sent_at + "Z")),
  }));
}

export async function sendMessage(itemId: string, text: string) {
  const userId = await getCurrentUserId();
  if (!userId) throw new Error("Not logged in");
  const { error } = await supabase.from("messages").insert({ item_id: itemId, sender_id: userId, text });
  if (error) throw error;
}

// my chats: items i posted or claimed that have messages or a claim, and items i messaged about - youssef241784
export async function getMyChats(): Promise<ChatSummary[]> {
  const userId = await getCurrentUserId();
  if (!userId) return [];

  const myPosts = await getMyPosts(userId);
  const { data: sent, error: sentError } = await supabase.from("messages").select("item_id").eq("sender_id", userId);
  if (sentError) throw sentError;

  const itemIds = [...new Set([...myPosts.map((item) => item.id), ...sent.map((row: any) => row.item_id)])];
  if (itemIds.length === 0) return [];

  const { data: messages, error } = await supabase
    .from("messages")
    .select("item_id, sender_id, text, sent_at")
    .in("item_id", itemIds)
    .order("sent_at", { ascending: false });
  if (error) throw error;

  const { data: items, error: itemsError } = await supabase
    .from("items")
    .select("id, name, category, reporter_id, claimant_id")
    .in("id", itemIds);
  if (itemsError) throw itemsError;

  const chats: ChatSummary[] = [];
  for (const item of items) {
    const last = messages.find((m: any) => m.item_id === item.id);
    if (!last && !item.claimant_id) continue;

    // the other student: the finder, the claimant, or whoever messaged me about my post
    let otherId = item.reporter_id === userId ? item.claimant_id : item.reporter_id;
    if (!otherId) otherId = messages.find((m: any) => m.item_id === item.id && m.sender_id !== userId)?.sender_id ?? null;
    chats.push({
      itemId: item.id,
      itemName: item.name,
      category: item.category,
      otherName: otherId ?? "",
      lastText: last ? last.text : "No messages yet",
      lastTime: last ? timeOf(new Date(last.sent_at + "Z")) : "",
      sortTime: last ? new Date(last.sent_at + "Z").getTime() : 0,
    });
  }

  const otherIds = [...new Set(chats.map((chat) => chat.otherName).filter((id) => id !== ""))];
  if (otherIds.length > 0) {
    const { data: users } = await supabase.from("users").select("id, name").in("id", otherIds);
    for (const chat of chats) {
      chat.otherName = users?.find((u: any) => u.id === chat.otherName)?.name ?? "Student";
    }
  }

  return chats.sort((a, b) => b.sortTime - a.sortTime);
}
