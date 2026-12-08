
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  loadItems,
  saveItems,
  ITEMS_STORAGE_KEY,
  StoredItem,
} from "../src/utils/lostFoundData";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

describe("My Items Screen", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  test("saves and loads lost and found items correctly", async () => {
    const items: StoredItem[] = [
      {
        id: 1,
        title: "Car keys, blue tag",
        subtitle: "Found by Nour · food court",
        icon: "⚿",
        status: "Lost",
        step: 3,
        note: "Ownership confirmed.",
      },
    ];

    await saveItems(items);
    const loadedItems = await loadItems([]);

    expect(loadedItems).toEqual(items);

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      ITEMS_STORAGE_KEY,
      JSON.stringify(items)
    );
  });
});
