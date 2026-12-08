import { ItemMode } from "@/models/item";

export type ReportForm = {
    mode: ItemMode;
    category: string;
    itemName: string;
    description: string;
    date: Date;
    location: string;
    securityQuestion: string;
    securityAnswer: string;
};

export type ReportErrors = {
    category?: string;
    itemName?: string;
    description?: string;
    date?: string;
    location?: string;
    securityQuestion?: string;
    securityAnswer?: string;
};

// checks the report form and returns a message for every field that is wrong - youssef241784
export function validateReport(form: ReportForm, locationNames: string[], now = new Date()): ReportErrors {
    const errors: ReportErrors = {};
    const name = form.itemName.trim();

    if (form.category === "") {
        errors.category = "Choose a category.";
    }

    if (name.length < 3) {
        errors.itemName = "Item name must be at least 3 characters.";
    } else if (name.length > 60) {
        errors.itemName = "Item name must be 60 characters or less.";
    }

    if (form.description.trim().length > 300) {
        errors.description = "Description must be 300 characters or less.";
    }

    if (form.date.getTime() > now.getTime()) {
        errors.date = "The date can't be in the future.";
    }

    if (!locationNames.includes(form.location)) {
        errors.location = "Choose a location from the list.";
    }

    if (form.mode === "found") {
        if (form.securityQuestion.trim().length < 5) {
            errors.securityQuestion = "Add a security question so only the owner can claim it.";
        }
        if (form.securityAnswer.trim() === "") {
            errors.securityAnswer = "Add the answer to your security question.";
        }
    }

    return errors;
}
