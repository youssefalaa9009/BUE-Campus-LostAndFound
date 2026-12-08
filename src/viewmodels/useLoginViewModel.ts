import { useState } from "react";
import { router } from "expo-router";
import { AuthErrors, validateLogin } from "@/models/authValidation";
import { signIn } from "@/services/authService";

export function useLoginViewModel() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState<AuthErrors>({});
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function login() {
        const found = validateLogin(email, password);
        setErrors(found);
        setMessage("");
        if (Object.keys(found).length > 0) return;

        setLoading(true);
        try {
            await signIn(email.trim().toLowerCase(), password);
            router.replace("/Homescreen");
        } catch (error: any) {
            // supabase says "Invalid login credentials" when the email or password is wrong - youssef241784
            if (error?.message?.includes("Invalid login")) {
                setMessage("Wrong email or password.");
            } else {
                setMessage("Couldn't log in. Check your internet and try again.");
            }
        } finally {
            setLoading(false);
        }
    }

    return {
        email,
        setEmail: (value: string) => { setEmail(value); setErrors({ ...errors, email: undefined }); },
        password,
        setPassword: (value: string) => { setPassword(value); setErrors({ ...errors, password: undefined }); },
        errors,
        message,
        loading,
        login,
        goToRegister: () => router.push("/register"),
    };
}
