import { useCallback, useEffect, useState } from "react";
import { Alert, Platform } from "react-native";
import { router, useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { CAMPUS_CENTER, CAMPUS_LOCATIONS } from "@/constants/locations";
import { CATEGORIES } from "@/constants/categories";
import { MAX_PHOTOS } from "@/constants/photos";
import { ItemMode, HeldAt } from "@/models/item";
import { ReportErrors, validateReport } from "@/models/reportValidation";
import { saveItem } from "@/services/itemsService";
import { clearDraftPhotos, getDraftPhotos, removeDraftPhoto } from "@/services/photoDraftService";

export function useReportItemViewModel() {
    const [mode, setMode] = useState<ItemMode>("lost");
    const [category, setCategory] = useState("");
    const [itemName, setItemName] = useState("");
    const [description, setDescription] = useState("");
    const [foundAt, setFoundAt] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);
    const [location, setLocation] = useState("");
    const [showMap, setShowMap] = useState(false);
    const [heldAt, setHeldAt] = useState<HeldAt>("finder");
    const [securityQuestion, setSecurityQuestion] = useState("");
    const [securityAnswer, setSecurityAnswer] = useState("");
    const [photos, setPhotos] = useState<string[]>(getDraftPhotos());
    const [errors, setErrors] = useState<ReportErrors>({});
    const [saving, setSaving] = useState(false);

    useFocusEffect(
        useCallback(() => {
            setPhotos(getDraftPhotos());
        }, [])
    );

    useEffect(() => clearDraftPhotos, []);

    const query = location.toLowerCase();
    const matches = CAMPUS_LOCATIONS.filter((place) =>
        place.name.toLowerCase().includes(query) ||
        place.detail.toLowerCase().includes(query)
    );
    const showSuggestions = location !== "" && !CAMPUS_LOCATIONS.some((place) => place.name === location);

    // the small map shows every campus place, tapping one picks it like the search list - youssef241784
    const mapPlaces = CAMPUS_LOCATIONS.map((place) => ({
        id: place.id,
        name: place.name,
        coordinate: { latitude: place.latitude, longitude: place.longitude },
        isSelected: place.name === location,
    }));

    function openPicker() {
        if (Platform.OS === "android") {
            DateTimePickerAndroid.open({
                value: foundAt,
                mode: "date",
                maximumDate: new Date(),
                onValueChange: (event, pickedDate) => {
                    DateTimePickerAndroid.open({
                        value: pickedDate,
                        mode: "time",
                        onValueChange: (event, pickedDateTime) => setFoundAt(pickedDateTime),
                    });
                },
            });
        }
        else if (Platform.OS === "ios") {
            setShowPicker(!showPicker);
        }
    }

    // removes the red message of a field as soon as the user changes it - youssef241784
    function clearError(field: keyof ReportErrors) {
        setErrors({ ...errors, [field]: undefined });
    }

    async function postItem() {
        if (saving) return;

        const found = validateReport(
            { mode, category, itemName, description, date: foundAt, location, securityQuestion, securityAnswer },
            CAMPUS_LOCATIONS.map((place) => place.name)
        );
        setErrors(found);

        if (Object.keys(found).length > 0) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert("Check the form", "Some fields need fixing. They are marked in red.");
            return;
        }

        const place = CAMPUS_LOCATIONS.find((p) => p.name === location);
        if (!place) return;

        setSaving(true);
        try {
            await saveItem({
                mode,
                category,
                name: itemName.trim(),
                description: description.trim(),
                locationId: place.id,
                happenedAt: foundAt,
                heldAt,
                photos,
                securityQuestion: mode === "found" ? securityQuestion.trim() : undefined,
                securityAnswer: mode === "found" ? securityAnswer.trim() : undefined,
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert("Item posted", "Your item has been posted.", [{ text: "OK", onPress: () => router.back() }]);
        } catch (error) {
            console.log(error);
            Alert.alert("Couldn't post your item", "Check your internet and try again.");
        } finally {
            setSaving(false);
        }
    }

    const dateLabel = `${foundAt.toLocaleDateString([], { day: "numeric", month: "short" })}, ${foundAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;

    return {
        categories: CATEGORIES,
        errors,
        saving,
        postItem,

        mode, setMode,
        category,
        setCategory: (value: string) => { setCategory(value); clearError("category"); },
        itemName,
        setItemName: (value: string) => { setItemName(value); clearError("itemName"); },
        description,
        setDescription: (value: string) => { setDescription(value); clearError("description"); },

        foundAt,
        setFoundAt: (value: Date) => { setFoundAt(value); clearError("date"); },
        dateLabel,
        showPicker, openPicker,

        location,
        setLocation: (value: string) => { setLocation(value); clearError("location"); },
        matches, showSuggestions,

        showMap,
        toggleMap: () => setShowMap(!showMap),
        mapRegion: { ...CAMPUS_CENTER, latitudeDelta: 0.006, longitudeDelta: 0.012 },
        mapPlaces,
        pickPlace: (name: string) => { setLocation(name); clearError("location"); },

        heldAt, setHeldAt,
        securityQuestion,
        setSecurityQuestion: (value: string) => { setSecurityQuestion(value); clearError("securityQuestion"); },
        securityAnswer,
        setSecurityAnswer: (value: string) => { setSecurityAnswer(value); clearError("securityAnswer"); },

        photos,
        canAddPhoto: photos.length < MAX_PHOTOS,
        removePhoto: (uri: string) => {
            removeDraftPhoto(uri);
            setPhotos(getDraftPhotos());
        },

        openCamera: () => router.push("/camera"),

        close: () => router.back(),
    };
}
