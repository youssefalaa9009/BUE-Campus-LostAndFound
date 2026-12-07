
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  loadMessages,
  saveMessages,
  MESSAGES_STORAGE_KEY,
  StoredMessage,
} from "../src/utils/lostFoundData";

describe("Chat Screen", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  test("saves and loads chat messages correctly", async () => {
    const messages: StoredMessage[] = [
      {
        id: 101,
        text: "Hello, I would like to ask about this item.",
        mine: true,
        time: "12:30",
      },
      {
        id: 102,
        text: "Sure, how can I help?",
        mine: false,
        time: "12:31",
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
});
