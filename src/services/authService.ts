import { supabase } from "@/services/supabase";

// creates the account and saves the name and email in our users table - youssef241784
export async function signUp(name: string, email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    if (!data.user) throw new Error("Sign up failed");

    const { error: userError } = await supabase.from("users").insert({ id: data.user.id, name, email });
    if (userError) throw userError;
}

export async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
}

export async function signOut() {
    await supabase.auth.signOut();
}

export async function getCurrentUserId() {
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? null;
}
