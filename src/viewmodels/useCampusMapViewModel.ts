import { useEffect, useState } from "react";
import { router } from "expo-router";
import { CAMPUS_CENTER, findLocation } from "@/constants/locations";
import { CATEGORIES } from "@/constants/categories";
import { Item } from "@/models/item";
import { getFoundItems } from "@/services/itemsService";
import { goBackOrHome, goToTab } from "@/viewmodels/tabNavigation";

// how much of the map is visible when it opens (whole campus) - youssef241784
const CAMPUS_REGION = {
    ...CAMPUS_CENTER,
    latitudeDelta: 0.006,
    longitudeDelta: 0.012,
};

function timeAgo(date: Date) {
    const minutes = Math.round((Date.now() - date.getTime()) / 60000);
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours} h ago`;
    const days = Math.floor(hours / 24);
    return days === 1 ? "Yesterday" : `${days} days ago`;
}

export function useCampusMapViewModel() {
    const [foundItems, setFoundItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedId, setSelectedId] = useState("");

    async function loadItems() {
        setLoading(true);
        setLoadError(false);
        try {
            setFoundItems(await getFoundItems());
        } catch (error) {
            console.log(error);
            setLoadError(true);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadItems();
    }, []);

    // search matches the item name, its category or the place it was found - youssef241784
    const query = search.trim().toLowerCase();
    const visibleItems = foundItems.filter((item) => {
        if (query === "") return true;
        const place = findLocation(item.locationId)?.name ?? "";
        const category = CATEGORIES.find((c) => c.id === item.category)?.label ?? "";
        return [item.name, place, category].some((text) => text.toLowerCase().includes(query));
    });

    const markers = visibleItems.flatMap((item) => {
        const place = findLocation(item.locationId);
        const category = CATEGORIES.find((c) => c.id === item.category);
        if (!place || !category) return [];
        return [{
            id: item.id,
            coordinate: { latitude: place.latitude, longitude: place.longitude },
            icon: category.icon,
            isSelected: item.id === selectedId,
        }];
    });

    const selectedItem = visibleItems.find((i) => i.id === selectedId);
    const selectedPlace = findLocation(selectedItem?.locationId ?? "");
    const selectedCategory = CATEGORIES.find((c) => c.id === selectedItem?.category);
    const selectedCard = selectedItem && selectedPlace && selectedCategory
        ? {
            name: selectedItem.name,
            place: selectedPlace.name,
            time: timeAgo(selectedItem.happenedAt),
            icon: selectedCategory.icon,
        }
        : null;

    return {
        region: CAMPUS_REGION,
        markers,
        loading,
        loadError,
        retry: loadItems,
        foundCount: visibleItems.length,
        noResults: query !== "" && visibleItems.length === 0,

        search,
        setSearch: (text: string) => {
            setSearch(text);
            setSelectedId("");
        },

        selectedCard,
        selectMarker: setSelectedId,
        clearSelection: () => setSelectedId(""),

        viewDetails: () => selectedItem && router.push({ pathname: "/itemDetails", params: { title: selectedItem.name } }),
        claim: () => router.push("/chat"),
        goBack: goBackOrHome,
        goToTab,
    };
}
