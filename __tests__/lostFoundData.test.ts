
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  loadItems,
  saveItems,
  loadMessages,
  saveMessages,
  markItemReturned,
  ITEMS_STORAGE_KEY,
  MESSAGES_STORAGE_KEY,
  StoredItem,
  StoredMessage,
} from "../src/utils/lostFoundData";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

describe("BUE Lost and Found - Unit Tests", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test("Test 1: saves and loads items from local storage", async () => {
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

  test("Test 2: saves and loads chat messages from local storage", async () => {
    const messages: StoredMessage[] = [
      {
        id: 101,
        text: "Testing persistent storage",
        mine: true,
        time: "12:30",
      },
    ];

    await saveMessages(messages);
    const loadedMessages = await loadMessages([]);

    expect(loadedMessages).toEqual(messages);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      MESSAGES_STORAGE_KEY,
      JSON.stringify(messages)
    );
  });

  test("Test 3: marks an item as returned", () => {
    const items: StoredItem[] = [
      {
        id: 2,
        title: "Car keys, blue tag",
        subtitle: "Found by Nour · food court",
        icon: "⚿",
        status: "Lost",
        step: 3,
        note: "Ownership confirmed.",
      },
      {
        id: 3,
        title: "Green water bottle",
        subtitle: "Lost in the sports hall",
        icon: "♧",
        status: "Lost",
        step: 2,
        note: "Waiting for a match.",
      },
    ];

    const updatedItems = markItemReturned(
      items,
      "Car keys, blue tag"
    );

    expect(updatedItems[0].step).toBe(4);
    expect(updatedItems[0].note).toBe(
      "Item returned successfully."
    );

    // The other item must remain unchanged.
    expect(updatedItems[1]).toEqual(items[1]);

    // The original array must not be modified.
    expect(items[0].step).toBe(3);
  });
});
