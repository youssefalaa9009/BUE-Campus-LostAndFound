import { Item, NewItem } from "@/models/item";
import { findLocation } from "@/constants/locations";
import { supabase } from "@/services/supabase";
import { getCurrentUserId } from "@/services/authService";
import { uploadPhoto } from "@/services/photoStorageService";

const DAY = 24 * 60 * 60 * 1000;

// gets the found items from the last 7 days, the security answer is not selected on purpose - youssef241784
export async function getFoundItems(days = 7): Promise<Item[]> {
    const since = new Date(Date.now() - days * DAY).toISOString();

    const { data, error } = await supabase
        .from("items")
        .select("id, type, category, name, description, location, date, held_at, photos")
        .eq("type", "found")
        .neq("status", "returned")
        .gte("date", since)
        .order("date", { ascending: false });
    if (error) throw error;

    return data.map((row: any) => ({
        id: row.id,
        mode: row.type,
        category: row.category,
        name: row.name,
        description: row.description ?? "",
        locationId: row.location,
        happenedAt: new Date(row.date + "Z"), // dates are saved in utc
        heldAt: row.held_at ?? undefined,
        photos: row.photos ?? [],
    }));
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
