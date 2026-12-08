import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { CAMPUS_CENTER, CampusLocation, findLocation } from "@/constants/locations";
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
    const [selectedPlaceId, setSelectedPlaceId] = useState("");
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

    // loads again every time the map opens, so a new post shows up straight away - youssef241784
    useFocusEffect(
        useCallback(() => {
            loadItems();
        }, [])
    );

    // search matches the item name, its category or the place it was found - youssef241784
    const query = search.trim().toLowerCase();
    const visibleItems = foundItems.filter((item) => {
        if (query === "") return true;
        const place = findLocation(item.locationId)?.name ?? "";
        const category = CATEGORIES.find((c) => c.id === item.category)?.label ?? "";
        return [item.name, place, category].some((text) => text.toLowerCase().includes(query));
    });

    // items in the same place share one pin, the pin shows how many there are - youssef241784
    const pins: { place: CampusLocation; items: Item[] }[] = [];
    for (const item of visibleItems) {
        const place = findLocation(item.locationId);
        if (!place || !CATEGORIES.some((c) => c.id === item.category)) continue;
        const pin = pins.find((p) => p.place.id === place.id);
        if (pin) pin.items.push(item);
        else pins.push({ place, items: [item] });
    }

    const markers = pins.map((pin) => ({
        id: pin.place.id,
        coordinate: { latitude: pin.place.latitude, longitude: pin.place.longitude },
        icon: CATEGORIES.find((c) => c.id === pin.items[0].category)!.icon,
        count: pin.items.length,
        isSelected: pin.place.id === selectedPlaceId,
    }));

    // a pin with one item opens its card, a pin with more opens the list - youssef241784
    function selectMarker(placeId: string) {
        const pin = pins.find((p) => p.place.id === placeId);
        setSelectedPlaceId(placeId);
        setSelectedId(pin && pin.items.length === 1 ? pin.items[0].id : "");
    }

    function clearSelection() {
        setSelectedPlaceId("");
        setSelectedId("");
    }

    const selectedPin = pins.find((p) => p.place.id === selectedPlaceId);
    const selectedList = selectedPin && selectedPin.items.length > 1 && selectedId === ""
        ? {
            place: selectedPin.place.name,
            items: selectedPin.items.map((item) => ({
                id: item.id,
                name: item.name,
                time: timeAgo(item.happenedAt),
                icon: CATEGORIES.find((c) => c.id === item.category)!.icon,
            })),
        }
        : null;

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
            clearSelection();
        },

        selectedCard,
        selectedList,
        openListItem: setSelectedId,
        selectMarker,
        clearSelection,

        viewDetails: () => selectedItem && router.push({ pathname: "/itemDetails", params: { id: selectedItem.id } }),
        claim: () => selectedItem && router.push({ pathname: "/itemDetails", params: { id: selectedItem.id } }),
        goBack: goBackOrHome,
        goToTab,
    };
}
