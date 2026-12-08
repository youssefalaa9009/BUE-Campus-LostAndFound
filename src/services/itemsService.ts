import { Item, ItemDetails, NewItem } from "@/models/item";
import { findLocation } from "@/constants/locations";
import { supabase } from "@/services/supabase";
import { getCurrentUserId } from "@/services/authService";
import { uploadPhoto } from "@/services/photoStorageService";

const DAY = 24 * 60 * 60 * 1000;

// gets the open found items from the last 7 days (claimed or returned ones are hidden), the security answer is not selected on purpose - youssef241784
export async function getFoundItems(days = 7): Promise<Item[]> {
    const since = new Date(Date.now() - days * DAY).toISOString();

    const { data, error } = await supabase
        .from("items")
        .select("id, type, category, name, description, location, date, held_at, photos")
        .eq("type", "found")
        .eq("status", "open")
        .gte("date", since)
        .order("date", { ascending: false });
    if (error) throw error;

    return data.map(toItem);
}

function toItem(row: any): Item {
    return {
        id: row.id,
        mode: row.type,
        category: row.category,
        name: row.name,
        description: row.description ?? "",
        locationId: row.location,
        happenedAt: new Date(row.date + "Z"), // dates are saved in utc
        heldAt: row.held_at ?? undefined,
        photos: row.photos ?? [],
    };
}

const DETAILS_COLUMNS = "id, type, category, name, description, location, date, held_at, photos, status, reporter_id, claimant_id, security_question, pickup_code";

function toDetails(row: any): ItemDetails {
    return {
        ...toItem(row),
        status: row.status ?? "open",
        reporterId: row.reporter_id,
        claimantId: row.claimant_id,
        securityQuestion: row.security_question,
        pickupCode: row.pickup_code,
    };
}

// one item by its id, used by item details and pickup - youssef241784
export async function getItem(id: string): Promise<ItemDetails> {
    const { data, error } = await supabase.from("items").select(DETAILS_COLUMNS).eq("id", id).single();
    if (error) throw error;
    return toDetails(data);
}

// items i posted, and found items i claimed - youssef241784
export async function getMyPosts(userId: string): Promise<ItemDetails[]> {
    const { data, error } = await supabase
        .from("items")
        .select(DETAILS_COLUMNS)
        .or(`reporter_id.eq.${userId},claimant_id.eq.${userId}`)
        .order("date", { ascending: false });
    if (error) throw error;
    return data.map(toDetails);
}

export async function getUserName(userId: string): Promise<string> {
    const { data } = await supabase.from("users").select("name").eq("id", userId).single();
    return data?.name ?? "a student";
}

// checks the security answer, if it is right the item becomes claimed by me - youssef241784
export async function claimItem(id: string, answer: string): Promise<boolean> {
    const userId = await getCurrentUserId();
    if (!userId) throw new Error("Not logged in");

    const { data, error } = await supabase.from("items").select("security_answer").eq("id", id).single();
    if (error) throw error;
    if ((data.security_answer ?? "").trim().toLowerCase() !== answer.trim().toLowerCase()) return false;

    const { error: updateError } = await supabase.from("items").update({ claimant_id: userId, status: "claimed" }).eq("id", id);
    if (updateError) throw updateError;
    return true;
}

export async function setItemReturned(id: string) {
    const { error } = await supabase.from("items").update({ status: "returned" }).eq("id", id);
    if (error) throw error;
}

export async function setPickupCode(id: string, code: string) {
    const { error } = await supabase.from("items").update({ pickup_code: code }).eq("id", id);
    if (error) throw error;
}

// uploads the photos first, then saves the item in the items table - youssef241784
export async function saveItem(item: NewItem) {
    const userId = await getCurrentUserId();
    if (!userId) throw new Error("Not logged in");

    const photoUrls: string[] = [];
    for (const uri of item.photos) {
        photoUrls.push(await uploadPhoto(uri));
    }

    const place = findLocation(item.locationId);

    const { error } = await supabase.from("items").insert({
        reporter_id: userId,
        type: item.mode,
        name: item.name,
        category: item.category,
        description: item.description,
        location: item.locationId,
        latitude: place?.latitude ?? null,
        longitude: place?.longitude ?? null,
        date: item.happenedAt.toISOString(),
        photos: photoUrls,
        held_at: item.mode === "found" ? item.heldAt : null,
        security_question: item.securityQuestion ?? null,
        security_answer: item.securityAnswer ?? null,
        pickup_code: item.mode === "found" ? String(Math.floor(1000 + Math.random() * 9000)) : null,
        status: "open",
    });
    if (error) throw error;
}
