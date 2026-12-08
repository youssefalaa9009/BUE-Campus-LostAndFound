
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

import {
  markItemReturned,
  StoredItem,
} from "../src/utils/lostFoundData";

describe("Item Details Screen", () => {
  test("updates the selected item as returned without changing other items", () => {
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
      {
        id: 2,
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

    expect(updatedItems[1]).toEqual(items[1]);
    expect(items[0].step).toBe(3);
  });
});
