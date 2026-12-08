import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { CATEGORIES } from "@/constants/categories";
import { CAMPUS_LOCATIONS } from "@/constants/locations";
import { Item } from "@/models/item";
import { getFoundItems } from "@/services/itemsService";
import { getPossibleMatch, hasUnread, loadNotifications } from "@/services/notificationsService";
import { getCurrentUser, loadProfile } from "@/services/profileService";
import { goToTab } from "@/viewmodels/tabNavigation";

const ALL = "all";

const DATE_RANGES = [
  { label: "Today", days: 1 },
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
];

function greetingFor(date: Date) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function timeAgo(date: Date) {
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

function placeName(locationId: string) {
  return CAMPUS_LOCATIONS.find((l) => l.id === locationId)?.name ?? "On campus";
}

export function useHomeViewModel() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(ALL);
  const [days, setDays] = useState(7);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [unread, setUnread] = useState(hasUnread());
  const [hasMatch, setHasMatch] = useState(getPossibleMatch() !== null);
  const [matchFor, setMatchFor] = useState("");
  const [userName, setUserName] = useState(getCurrentUser()?.name ?? null);
  const [foundItems, setFoundItems] = useState<Item[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadNotifications()
        .then(() => {
          setUnread(hasUnread());
          setHasMatch(getPossibleMatch() !== null);
          setMatchFor(getPossibleMatch()?.lostItemTitle ?? "");
        })
        .catch((error) => console.log(error));
      loadProfile()
        .then((user) => setUserName(user?.name ?? null))
        .catch((error) => console.log(error));
      // items come from supabase now, so they load when the screen opens or the date filter changes - youssef241784
      getFoundItems(days)
        .then(setFoundItems)
        .catch((error) => console.log(error));
    }, [days])
  );

  const query = search.trim().toLowerCase();

  const items = foundItems
    .filter((item) => category === ALL || item.category === category)
    .map((item) => {
      const itemCategory = CATEGORIES.find((c) => c.id === item.category) ?? CATEGORIES[CATEGORIES.length - 1];
      return {
        id: item.id,
        name: item.name,
        place: placeName(item.locationId),
        time: timeAgo(item.happenedAt),
        icon: itemCategory.icon,
        categoryLabel: itemCategory.label,
        happenedAt: item.happenedAt.getTime(),
      };
    })
    .filter((item) =>
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.place.toLowerCase().includes(query) ||
      item.categoryLabel.toLowerCase().includes(query)
    )
    .sort((a, b) => b.happenedAt - a.happenedAt);

  const categories = [
    { id: ALL, label: "All" },
    ...CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
  ].map((c) => ({ ...c, selected: c.id === category }));

  const dateRanges = DATE_RANGES.map((range) => ({ ...range, selected: range.days === days }));

  return {
    greeting: userName ? `${greetingFor(new Date())}, ${userName}` : greetingFor(new Date()),
    hasUnread: unread,
    hasMatch,
    matchFor,

    search,
    setSearch,
    clearSearch: () => setSearch(""),

    categories,
    selectCategory: setCategory,

    filtersOpen,
    toggleFilters: () => setFiltersOpen((open) => !open),
    dateRanges,
    selectDays: setDays,
    filtersActive: days !== 7,

    items,
    openItem: (id: string) => router.push({ pathname: "/itemDetails", params: { id } }),

    openNotifications: () => router.push("/notifications"),
    openChats: () => router.push("/chats"),
    openMatches: () => router.push("/notifications"),
    openMap: () => goToTab("Map"),
    goToTab,
  };
}
