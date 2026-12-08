import { useState } from "react";
import { router } from "expo-router";
import { AuthErrors, validateRegister } from "@/models/authValidation";
import { signUp } from "@/services/authService";

export function useRegisterViewModel() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState<AuthErrors>({});
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function register() {
        const found = validateRegister(name, email, password);
        setErrors(found);
        setMessage("");
        if (Object.keys(found).length > 0) return;

        setLoading(true);
        try {
            await signUp(name.trim(), email.trim().toLowerCase(), password);
            router.replace("/Homescreen");
        } catch (error: any) {
            if (error?.message?.includes("already registered")) {
                setMessage("An account with this email already exists. Try logging in.");
            } else {
                setMessage("Couldn't create your account. Check your internet and try again.");
            }
        } finally {
            setLoading(false);
        }
    }

    return {
        name,
        setName: (value: string) => { setName(value); setErrors({ ...errors, name: undefined }); },
        email,
        setEmail: (value: string) => { setEmail(value); setErrors({ ...errors, email: undefined }); },
        password,
        setPassword: (value: string) => { setPassword(value); setErrors({ ...errors, password: undefined }); },
        errors,
        message,
        loading,
        register,
        goToLogin: () => router.back(),
    };
}
