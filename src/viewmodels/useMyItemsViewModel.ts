import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { MyItem, MyItemStatus } from "@/models/myItem";
import { loadMyItems } from "@/services/myItemsService";
import { goToTab } from "@/viewmodels/tabNavigation";

const TABS: MyItemStatus[] = ["Lost", "Found"];

export function useMyItemsViewModel() {
  const [items, setItems] = useState<MyItem[]>([]);
  const [itemTab, setItemTab] = useState<MyItemStatus>("Lost");

  useFocusEffect(
    useCallback(() => {
      loadMyItems()
        .then(setItems)
        .catch((error) => console.log(error));
    }, [])
  );

  function openDetails(id: string) {
    router.push({ pathname: "/itemDetails", params: { id } });
  }

  function openPickup(id: string) {
    router.push({ pathname: "/QRCodeScan", params: { itemId: id } });
  }

  // the button depends on where the item is in the process - youssef241784
  function actionFor(item: MyItem) {
    if (item.stage === "returned") return { title: "View details", light: true, onPress: () => openDetails(item.id) };
    if (item.stage === "claimed") return { title: item.isOwner ? "Pickup code" : "Scan code", light: false, onPress: () => openPickup(item.id) };
    return { title: "View", light: false, onPress: () => openDetails(item.id) };
  }

  const tabs = TABS.map((tab) => ({
    tab,
    label: `${tab} (${items.filter((item) => item.status === tab).length})`,
    selected: tab === itemTab,
  }));

  const cards = items
    .filter((item) => item.status === itemTab)
    .map((item) => ({
      ...item,
      badge: item.step === 4 ? "Returned" : item.status,
      action: actionFor(item),
    }));

  return {
    tabs,
    selectTab: setItemTab,
    cards,
    openDetails,
    reportItem: () => router.push("/reportItem"),
    goToTab,
  };
}
