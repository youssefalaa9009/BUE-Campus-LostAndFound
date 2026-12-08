import { File } from "expo-file-system";
import { supabase } from "@/services/supabase";

// uploads a photo from the phone to the item-photos bucket and gives back its link - youssef241784
export async function uploadPhoto(uri: string) {
    const file = new File(uri);
    const fileName = `${Date.now()}-${Math.floor(Math.random() * 1000)}.jpg`;
    const bytes = await file.bytes();

    const { error } = await supabase.storage.from("item-photos").upload(fileName, bytes, { contentType: "image/jpeg" });
    if (error) throw error;

    return supabase.storage.from("item-photos").getPublicUrl(fileName).data.publicUrl;
}
