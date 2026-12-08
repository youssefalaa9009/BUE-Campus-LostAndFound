// unit test 1: report an item form validation - youssef241784
import { ReportForm, validateReport } from "../src/models/reportValidation";

const NOW = new Date("2026-12-08T12:00:00");
const LOCATIONS = ["Food Court", "SLC", "Building A"];

function validFoundItem(): ReportForm {
    return {
        mode: "found",
        category: "keys",
        itemName: "Car keys with a blue tag",
        description: "Three keys on a ring",
        date: new Date("2026-12-08T10:00:00"),
        location: "Food Court",
        securityQuestion: "What is on the keyring?",
        securityAnswer: "a star",
    };
}

describe("validateReport", () => {
    test("a valid found item has no errors", () => {
        expect(validateReport(validFoundItem(), LOCATIONS, NOW)).toEqual({});
    });

    test("missing category, short name and unknown location give errors", () => {
        const form = { ...validFoundItem(), category: "", itemName: "ab", location: "Mars" };
        const errors = validateReport(form, LOCATIONS, NOW);
        expect(errors.category).toBe("Choose a category.");
        expect(errors.itemName).toBe("Item name must be at least 3 characters.");
        expect(errors.location).toBe("Choose a location from the list.");
    });

    test("a date in the future gives an error", () => {
        const form = { ...validFoundItem(), date: new Date("2026-12-09T12:00:00") };
        expect(validateReport(form, LOCATIONS, NOW).date).toBe("The date can't be in the future.");
    });

    test("found items need a security question but lost items don't", () => {
        const found = { ...validFoundItem(), securityQuestion: "", securityAnswer: "" };
        const foundErrors = validateReport(found, LOCATIONS, NOW);
        expect(foundErrors.securityQuestion).toBeDefined();
        expect(foundErrors.securityAnswer).toBeDefined();

        const lost = { ...found, mode: "lost" as const };
        expect(validateReport(lost, LOCATIONS, NOW)).toEqual({});
    });
});
