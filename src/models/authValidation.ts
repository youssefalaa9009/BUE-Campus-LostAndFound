export type AuthErrors = {
    name?: string;
    email?: string;
    password?: string;
};

// only bue emails can make an account - youssef241784
export function isBueEmail(email: string) {
    return email.trim().toLowerCase().endsWith("@bue.edu.eg");
}

export function validateLogin(email: string, password: string): AuthErrors {
    const errors: AuthErrors = {};
    if (!isBueEmail(email)) errors.email = "Enter your BUE email (@bue.edu.eg).";
    if (password === "") errors.password = "Enter your password.";
    return errors;
}

export function validateRegister(name: string, email: string, password: string): AuthErrors {
    const errors: AuthErrors = {};
    if (name.trim().length < 2) errors.name = "Enter your name.";
    if (!isBueEmail(email)) errors.email = "Enter your BUE email (@bue.edu.eg).";
    if (password.length < 6) errors.password = "Password must be at least 6 characters.";
    return errors;
}
