import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";

// connects the app to our supabase project, the url and key come from .env - youssef241784
export const supabase = createClient(
    process.env.EXPO_PUBLIC_SUPABASE_URL ?? "",
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
    { auth: { persistSession: false } }
);
