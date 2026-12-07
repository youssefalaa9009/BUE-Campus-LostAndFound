
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  loadItems,
  loadMessages,
  saveItems,
  saveMessages,
  markItemReturned,
} from "../utils/lostFoundData";

type Screen =
  | "details"
  | "chat"
  | "myItems"
  | "home"
  | "map"
  | "profile"
  | "report";

type ItemStatus = "Lost" | "Found";

type Item = {
  id: number;
  title: string;
  subtitle: string;
  icon: string;
  status: ItemStatus;
  step: number;
  note: string;
};

type Message = {
  id: number;
  text: string;
  mine: boolean;
  time: string;
};

const C = {
  green: "#376951",
  greenDark: "#2E5D47",
  mint: "#DCEBE2",
  pale: "#E8EEE4",
  background: "#F3F6F0",
  white: "#FFFFFF",
  text: "#18221D",
  muted: "#6E7972",
  border: "#DDE6DC",
  amber: "#E7A64B",
  amberPale: "#F8EBD5",
};

const initialItems: Item[] = [
  {
    id: 1,
    title: "White earphones case",
    subtitle: "Alert on · lost in lecture hall B today",
    icon: "♫",
    status: "Lost",
    step: 2,
    note: "2 possible matches to review",
  },
  {
    id: 2,
    title: "Car keys, blue tag",
    subtitle: "Found by Nour · food court",
    icon: "⚿",
    status: "Lost",
    step: 3,
    note: "Ownership confirmed. Pick up before 4 PM.",
  },
  {
    id: 3,
    title: "Green water bottle",
    subtitle: "Lost in the sports hall · 2 weeks ago",
    icon: "♧",
    status: "Lost",
    step: 2,
    note: "Waiting for a match.",
  },
  {
    id: 4,
    title: "Black notebook",
    subtitle: "Found near the library · yesterday",
    icon: "▤",
    status: "Found",
    step: 2,
    note: "Waiting for the owner to respond.",
  },
  {
    id: 5,
    title: "Student ID card",
    subtitle: "Found at the main entrance · today",
    icon: "▣",
    status: "Found",
    step: 1,
    note: "A possible owner match was found.",
  },
];

const initialMessages: Message[] = [
  {
    id: 1,
    text: "Hi! Glad they’re yours. I’m at the food court until 4.",
    mine: false,
    time: "11:03",
  },
  {
    id: 2,
    text: "Thank you so much! I have a lecture until 3:15. Could we meet right after?",
    mine: true,
    time: "11:05",
  },
  {
    id: 3,
    text: "Sure, at the table where I found them.",
    mine: false,
    time: "11:06",
  },
];

function ActionButton({
  title,
  onPress,
  light = false,
  compact = false,
}: {
  title: string;
  onPress: () => void;
  light?: boolean;
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        light && styles.buttonLight,
        compact && styles.buttonCompact,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          light && styles.buttonTextLight,
          compact && styles.buttonTextCompact,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

function BottomNav({
  active,
  onChange,
  onReport,
}: {
  active: string;
  onChange: (screen: Screen) => void;
  onReport: () => void;
}) {
  const tabs: { label: string; icon: string; screen: Screen }[] = [
    { label: "Home", icon: "⌂", screen: "home" },
    { label: "Map", icon: "⌖", screen: "map" },
    { label: "My items", icon: "▢", screen: "myItems" },
    { label: "Profile", icon: "♙", screen: "profile" },
  ];

  return (
    <View style={styles.bottomNav}>
      {tabs.slice(0, 2).map((tab) => (
        <Pressable
          key={tab.label}
          style={styles.navTab}
          onPress={() => onChange(tab.screen)}
        >
          <Text style={[styles.navIcon, active === tab.screen && styles.navActive]}>
            {tab.icon}
          </Text>
          <Text style={[styles.navLabel, active === tab.screen && styles.navActive]}>
            {tab.label}
          </Text>
        </Pressable>
      ))}

      <Pressable onPress={onReport} style={styles.reportNav}>
        <Text style={styles.reportPlus}>＋</Text>
        <Text style={styles.navLabel}>Report</Text>
      </Pressable>

      {tabs.slice(2).map((tab) => (
        <Pressable
          key={tab.label}
          style={styles.navTab}
          onPress={() => onChange(tab.screen)}
        >
          <Text style={[styles.navIcon, active === tab.screen && styles.navActive]}>
            {tab.icon}
          </Text>
          <Text style={[styles.navLabel, active === tab.screen && styles.navActive]}>
            {tab.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function Index() {
  const [screen, setScreen] = useState<Screen>("myItems");
  const [items, setItems] = useState<Item[]>(initialItems);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [storageLoaded, setStorageLoaded] = useState(false);
  const [itemTab, setItemTab] = useState<ItemStatus>("Lost");
  const [draft, setDraft] = useState("");
  const [pickupCodeVisible, setPickupCodeVisible] = useState(false);
  const [detailTitle, setDetailTitle] = useState("Car keys, blue tag");

  // Load saved items and messages.
  useEffect(() => {
    const loadData = async () => {
      try {
        const [savedItems, savedMessages] = await Promise.all([
          loadItems(initialItems),
          loadMessages(initialMessages),
        ]);

        // Correct the old sample Green water bottle status if it was
        // saved using the previous demonstration data.
        const correctedItems = savedItems.map((item) => {
          if (
            item.title === "Green water bottle" &&
            item.note === "Item returned successfully."
          ) {
            return {
              ...item,
              step: 2,
              note: "Waiting for a match.",
            };
          }
          return item;
        });

        setItems(correctedItems);
        setMessages(savedMessages);
      } catch (error) {
        console.error("Error loading saved data:", error);
        Alert.alert(
          "Storage error",
          "Some saved data could not be loaded. The app will use its default data."
        );
      } finally {
        setStorageLoaded(true);
      }
    };

    loadData();
  }, []);

  // Save items and messages whenever they change.
  useEffect(() => {
    if (!storageLoaded) return;

    const saveData = async () => {
      try {
        await Promise.all([saveItems(items), saveMessages(messages)]);
      } catch (error) {
        console.error("Error saving data:", error);
        Alert.alert("Storage error", "Your latest changes could not be saved.");
      }
    };

    saveData();
  }, [items, messages, storageLoaded]);

  const filteredItems = useMemo(
    () => items.filter((item) => item.status === itemTab),
    [items, itemTab]
  );

  const selectedItem = items.find((item) => item.title === detailTitle);
  const selectedItemReturned = selectedItem?.step === 4;

  const openDetails = (title: string) => {
    setDetailTitle(title);
    setScreen("details");
  };

  const openChat = () => {
    // Chat is available regardless of whether an item is Lost,
    // Found, or already marked as Returned.
    setScreen("chat");
  };

  // Android native share sheet.
  const shareItem = async () => {
    try {
      await Share.share({
        message:
          `BUE Lost & Found\n\n` +
          `Item: ${detailTitle}\n` +
          `Location: Food court, counter 3\n\n` +
          `Shared from the BUE Campus Lost & Found app.`,
      });
    } catch (error) {
      Alert.alert(
        "Sharing failed",
        "Unable to share this item. Please try again."
      );
    }
  };

  // Send a chat message.
  const sendMessage = (text = draft) => {
    const clean = text.trim();
    if (!clean) return;

    const newMessage: Message = {
      id: Date.now(),
      text: clean,
      mine: true,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    };

    setMessages((previous) => [...previous, newMessage]);
    setDraft("");
  };

  // Mark only the currently selected item as returned.
  const confirmReturned = () => {
    setItems((previous) => markItemReturned(previous, detailTitle));
    setPickupCodeVisible(false);

    Alert.alert(
      "Marked as returned",
      `${detailTitle} has been marked as returned. You can still open its chat.`
    );
  };

  // ITEM DETAILS SCREEN
  const renderDetails = () => (
    <View style={styles.flex}>
      <ScrollView
        style={styles.page}
        contentContainerStyle={styles.detailsContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <Pressable
              style={styles.circleButton}
              onPress={() => setScreen("myItems")}
            >
              <Text style={styles.circleButtonText}>‹</Text>
            </Pressable>

            <Pressable
              style={styles.circleButton}
              onPress={shareItem}
              accessibilityLabel="Share item"
            >
              <Text style={styles.shareIcon}>↥</Text>
            </Pressable>
          </View>

          <View style={styles.keyArt}>
            <Text style={styles.keyEmoji}>
              {selectedItem?.icon ?? "▢"}
            </Text>
          </View>

          <View style={styles.dots}>
            <View style={styles.dotActive} />
            <View style={styles.dot} />
          </View>
        </View>

        <View style={styles.detailBody}>
          <View style={[styles.statusPill, selectedItemReturned && styles.returnedPill]}>
            <Text style={styles.statusPillText}>
              {selectedItemReturned ? "Returned" : selectedItem?.status ?? "Item"}
            </Text>
          </View>

          <Text style={styles.detailTitle}>{detailTitle}</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Item status</Text>
              <Text style={styles.infoValue}>
                {selectedItemReturned ? "Returned" : selectedItem?.status ?? "Unknown"}
              </Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Item location</Text>
              <Text style={styles.infoValue}>Campus</Text>
            </View>
          </View>

          <Text style={styles.description}>
            {selectedItem?.subtitle ??
              "View the item details and contact the other person to arrange a safe handover."}
          </Text>

          <View style={styles.posterCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarLetter}>N</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.posterName}>Posted by Nour · Engineering</Text>
              <Text style={styles.posterSub}>BUE campus account</Text>
            </View>
          </View>

          {selectedItem ? (
            <View style={styles.progressSection}>
              <Text style={styles.sectionTitle}>Item progress</Text>
              <View style={styles.progressBars}>
                {["Alert on", "Match found", "Verified", "Returned"].map(
                  (label, index) => (
                    <View
                      key={label}
                      style={[
                        styles.progressBar,
                        index < selectedItem.step && styles.progressBarActive,
                      ]}
                    />
                  )
                )}
              </View>
              <View style={styles.progressLabels}>
                {["Alert", "Match", "Verified", "Returned"].map((label) => (
                  <Text key={label} style={styles.progressLabel}>{label}</Text>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={styles.bottomAction}>
        <ActionButton
          title="Chat about this item"
          onPress={openChat}
        />

        {selectedItemReturned ? (
          <Text style={styles.returnedMessage}>
            This item has been returned. You can still access its chat.
          </Text>
        ) : (
          <Pressable
            style={styles.secondaryAction}
            onPress={() => {
              setScreen("chat");
              setPickupCodeVisible(true);
            }}
          >
            <Text style={styles.secondaryActionText}>Open pickup options</Text>
          </Pressable>
        )}
      </View>
    </View>
  );

  // CHAT SCREEN
  const renderChat = () => (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={12}
    >
      <View style={styles.chatHeader}>
        <Pressable
          style={styles.chatBack}
          onPress={() => setScreen("details")}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>

        <View style={styles.avatar}>
          <Text style={styles.avatarLetter}>N</Text>
        </View>

        <View style={styles.chatPerson}>
          <Text style={styles.chatName}>Nour</Text>
          <Text style={styles.chatPresence}>Campus contact · Online</Text>
        </View>

        <ActionButton
          title="Pickup code"
          compact
          onPress={() => setPickupCodeVisible(true)}
        />
      </View>

      <View style={styles.chatItemStrip}>
        <Text style={styles.stripKey}>▢</Text>
        <Text style={styles.stripTitle} numberOfLines={1}>
          {detailTitle}
        </Text>
        <View style={styles.verifiedPill}>
          <Text style={styles.verifiedText}>
            {selectedItemReturned ? "Returned" : "Item chat"}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.chatScroll}
        contentContainerStyle={styles.chatMessages}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.systemMessage}>
          <Text style={styles.systemText}>
            You are chatting about: {detailTitle}. Use this chat to discuss
            the item and arrange a safe handover.
          </Text>
        </View>

        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageGroup,
              message.mine && styles.messageGroupMine,
            ]}
          >
            <View
              style={[
                styles.messageBubble,
                message.mine ? styles.myBubble : styles.theirBubble,
              ]}
            >
              <Text
                style={[
                  styles.messageText,
                  message.mine && styles.myMessageText,
                ]}
              >
                {message.text}
              </Text>
            </View>

            <Text
              style={[
                styles.messageTime,
                message.mine && styles.timeMine,
              ]}
            >
              {message.time}
            </Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.quickReplies}>
        {["On my way", "Running 5 min late", "Can we meet at 3:30?"].map(
          (reply) => (
            <Pressable
              key={reply}
              style={styles.quickChip}
              onPress={() => sendMessage(reply)}
            >
              <Text style={styles.quickText}>{reply}</Text>
            </Pressable>
          )
        )}
      </View>

      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Write a message..."
          placeholderTextColor={C.muted}
          style={styles.messageInput}
          returnKeyType="send"
          onSubmitEditing={() => sendMessage()}
        />

        <Pressable
          style={styles.sendButton}
          onPress={() => sendMessage()}
          accessibilityLabel="Send message"
        >
          <Text style={styles.sendIcon}>➤</Text>
        </Pressable>
      </View>

      <Text style={styles.safetyNote}>
        For your safety, meet in a public place on campus.
      </Text>

      {pickupCodeVisible ? (
        <View style={styles.modalShade}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Pickup code</Text>
            <Text style={styles.modalDescription}>
              Show this code when collecting the item.
            </Text>
            <Text style={styles.pickupCode}>BUE · 482 196</Text>

            <ActionButton
              title="Done"
              onPress={() => setPickupCodeVisible(false)}
            />

            <Pressable
              onPress={confirmReturned}
              style={styles.markReturned}
            >
              <Text style={styles.markReturnedText}>
                Mark this item as returned
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );

  // MY ITEMS SCREEN
  const renderMyItems = () => (
    <View style={styles.flex}>
      <ScrollView
        style={styles.page}
        contentContainerStyle={styles.myItemsContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.listHeader}>
          <Text style={styles.pageTitle}>My items</Text>
        </View>

        <View style={styles.segment}>
          {(["Lost", "Found"] as ItemStatus[]).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setItemTab(tab)}
              style={[
                styles.segmentOption,
                itemTab === tab && styles.segmentSelected,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  itemTab === tab && styles.segmentTextSelected,
                ]}
              >
                {tab} ({items.filter((item) => item.status === tab).length})
              </Text>
            </Pressable>
          ))}
        </View>

        {filteredItems.map((item) => (
          <View key={item.id} style={styles.itemCard}>
            <View style={styles.itemHeading}>
              <View style={styles.iconTile}>
                <Text style={styles.tileIcon}>{item.icon}</Text>
              </View>

              <Pressable
                style={styles.itemTitleWrap}
                onPress={() => openDetails(item.title)}
              >
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
              </Pressable>

              <View style={styles.lostBadge}>
                <Text style={styles.lostBadgeText}>
                  {item.step === 4 ? "Returned" : item.status}
                </Text>
              </View>
            </View>

            <View style={styles.progressBars}>
              {["Alert", "Match", "Verified", "Returned"].map(
                (label, index) => (
                  <View
                    key={label}
                    style={[
                      styles.progressBar,
                      index < item.step && styles.progressBarActive,
                    ]}
                  />
                )
              )}
            </View>

            <Text style={styles.itemNote}>{item.note}</Text>

            <View style={styles.itemButtons}>
              <View style={styles.itemButton}>
                <ActionButton
                  title="View details"
                  compact
                  light
                  onPress={() => openDetails(item.title)}
                />
              </View>
              <View style={styles.itemButton}>
                <ActionButton
                  title="Chat"
                  compact
                  onPress={() => {
                    setDetailTitle(item.title);
                    setScreen("chat");
                  }}
                />
              </View>
            </View>
          </View>
        ))}

        {filteredItems.length === 0 ? (
          <Text style={styles.emptyText}>There are no {itemTab} items yet.</Text>
        ) : null}
      </ScrollView>

      <BottomNav
        active="myItems"
        onChange={setScreen}
        onReport={() =>
          Alert.alert(
            "Not available",
            "The report form is handled by another part of the project."
          )
        }
      />
    </View>
  );

  // Other navigation screens retained for the shared project.
  const renderSimple = (
    title: string,
    icon: string,
    description: string,
    action: string,
    onAction: () => void
  ) => (
    <View style={styles.simplePage}>
      <Text style={styles.pageTitle}>{title}</Text>

      <View style={styles.simpleIcon}>
        <Text style={styles.simpleIconText}>{icon}</Text>
      </View>

      <Text style={styles.simpleHeading}>
        {title === "Home"
          ? "Campus lost & found"
          : title === "Map"
            ? "Find a safe pickup point"
            : "Your campus profile"}
      </Text>

      <Text style={styles.simpleDescription}>{description}</Text>
      <ActionButton title={action} onPress={onAction} />

      <View style={{ flex: 1 }} />

      <BottomNav
        active={screen}
        onChange={setScreen}
        onReport={() => setScreen("report")}
      />
    </View>
  );

  return (
    <View style={styles.app}>
      <StatusBar barStyle="dark-content" backgroundColor={C.background} />

      {screen === "details"
        ? renderDetails()
        : screen === "chat"
          ? renderChat()
          : screen === "myItems"
            ? renderMyItems()
            : screen === "home"
              ? renderSimple(
                  "Home",
                  "⌂",
                  "Report a lost item, browse found items, and get it back safely.",
                  "Browse my items",
                  () => setScreen("myItems")
                )
              : screen === "map"
                ? renderSimple(
                    "Map",
                    "⌖",
                    "Arrange a handover at a public campus location.",
                    "View my items",
                    () => setScreen("myItems")
                  )
                : screen === "report"
                  ? renderSimple(
                      "Report",
                      "＋",
                      "The report screen is handled by another part of the project.",
                      "Back to My items",
                      () => setScreen("myItems")
                    )
                  : renderSimple(
                      "Profile",
                      "♙",
                      "Your BUE account is verified.",
                      "My items",
                      () => setScreen("myItems")
                    )}
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: C.background },
  flex: { flex: 1, backgroundColor: C.background },
  page: { flex: 1, backgroundColor: C.background },
  detailsContent: { paddingBottom: 25 },

  hero: {
    backgroundColor: C.mint,
    borderBottomLeftRadius: 48,
    borderBottomRightRadius: 48,
    minHeight: 300,
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 20,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  circleButton: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
  },
  circleButtonText: { color: C.text, fontSize: 39, lineHeight: 42, marginTop: -5 },
  shareIcon: { color: C.text, fontSize: 29, lineHeight: 34 },
  keyArt: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 190,
  },
  keyEmoji: { fontSize: 110, color: C.green },
  dots: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  dotActive: { width: 28, height: 7, borderRadius: 5, backgroundColor: C.green },
  dot: { width: 8, height: 8, borderRadius: 5, backgroundColor: C.white },

  detailBody: { paddingHorizontal: 24, paddingTop: 24 },
  statusPill: {
    backgroundColor: C.green,
    alignSelf: "flex-start",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    marginBottom: 12,
  },
  returnedPill: { backgroundColor: C.amber },
  statusPillText: { color: C.white, fontSize: 15, fontWeight: "700" },
  detailTitle: {
    fontSize: 30,
    lineHeight: 37,
    letterSpacing: -0.8,
    fontWeight: "800",
    color: C.text,
    marginBottom: 23,
  },
  infoRow: { flexDirection: "row", gap: 12 },
  infoCard: {
    flex: 1,
    minHeight: 90,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 26,
    padding: 17,
  },
  infoLabel: { color: C.muted, fontSize: 15, marginBottom: 4 },
  infoValue: { color: C.text, fontWeight: "700", fontSize: 17 },
  description: {
    color: C.muted,
    fontSize: 16,
    lineHeight: 25,
    marginTop: 24,
    marginBottom: 24,
  },
  posterCard: {
    backgroundColor: C.pale,
    borderRadius: 27,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.amber,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLetter: { color: "#342712", fontSize: 22, fontWeight: "700" },
  posterName: { color: C.text, fontSize: 15, fontWeight: "700", marginBottom: 3 },
  posterSub: { color: C.muted, fontSize: 14 },
  progressSection: { marginTop: 25 },
  sectionTitle: { color: C.text, fontSize: 18, fontWeight: "800", marginBottom: 12 },
  progressBars: { flexDirection: "row", gap: 5, marginBottom: 9 },
  progressBar: { flex: 1, height: 7, borderRadius: 5, backgroundColor: "#DCE4DA" },
  progressBarActive: { backgroundColor: C.green },
  progressLabels: { flexDirection: "row", justifyContent: "space-between" },
  progressLabel: { color: C.muted, fontSize: 11 },

  bottomAction: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5EBE3",
    backgroundColor: C.background,
  },
  returnedMessage: { color: C.muted, textAlign: "center", marginTop: 10, fontSize: 13 },
  secondaryAction: { alignItems: "center", padding: 12 },
  secondaryActionText: { color: C.green, fontWeight: "700", fontSize: 15 },

  button: {
    backgroundColor: C.green,
    borderRadius: 23,
    minHeight: 54,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonLight: { backgroundColor: C.pale },
  buttonCompact: { minHeight: 42, borderRadius: 17, paddingHorizontal: 13, paddingVertical: 9 },
  buttonText: { color: C.white, fontSize: 17, fontWeight: "700" },
  buttonTextLight: { color: C.green },
  buttonTextCompact: { fontSize: 14 },
  pressed: { opacity: 0.75 },

  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 13,
    gap: 10,
  },
  chatBack: { width: 30, alignItems: "center", justifyContent: "center" },
  backText: { color: C.text, fontSize: 35, lineHeight: 40 },
  chatPerson: { flex: 1 },
  chatName: { fontSize: 19, fontWeight: "800", color: C.text },
  chatPresence: { color: C.muted, fontSize: 13 },
  chatItemStrip: {
    marginHorizontal: 15,
    backgroundColor: C.pale,
    borderRadius: 22,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 13,
  },
  stripKey: { color: C.green, fontSize: 23 },
  stripTitle: { color: C.text, fontSize: 14, fontWeight: "700", flex: 1 },
  verifiedPill: { backgroundColor: C.mint, borderRadius: 13, paddingHorizontal: 9, paddingVertical: 7 },
  verifiedText: { color: C.green, fontSize: 12, fontWeight: "700" },
  chatScroll: { flex: 1, borderTopWidth: 1, borderTopColor: "#E6ECE4" },
  chatMessages: { paddingHorizontal: 16, paddingTop: 15, paddingBottom: 12 },
  systemMessage: { backgroundColor: C.pale, borderRadius: 20, padding: 12, marginBottom: 15 },
  systemText: { color: C.muted, fontSize: 13, textAlign: "center", lineHeight: 20 },
  messageGroup: { alignSelf: "flex-start", maxWidth: "87%", marginBottom: 13 },
  messageGroupMine: { alignSelf: "flex-end" },
  messageBubble: { paddingHorizontal: 16, paddingVertical: 14, borderRadius: 25 },
  theirBubble: { backgroundColor: C.white, borderBottomLeftRadius: 10 },
  myBubble: { backgroundColor: C.green, borderBottomRightRadius: 10 },
  messageText: { color: C.text, fontSize: 15, lineHeight: 23 },
  myMessageText: { color: C.white },
  messageTime: { color: C.muted, fontSize: 11, marginTop: 5 },
  timeMine: { textAlign: "right" },
  quickReplies: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: "#E3EAE1",
  },
  quickChip: {
    borderRadius: 20,
    backgroundColor: C.background,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  quickText: { color: C.text, fontSize: 12 },
  composer: { flexDirection: "row", alignItems: "center", gap: 9, paddingHorizontal: 14, paddingVertical: 10 },
  messageInput: {
    flex: 1,
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 20,
    backgroundColor: C.background,
    paddingHorizontal: 16,
    fontSize: 15,
    color: C.text,
  },
  sendButton: {
    width: 54,
    height: 54,
    borderRadius: 20,
    backgroundColor: C.green,
    alignItems: "center",
    justifyContent: "center",
  },
  sendIcon: { color: C.white, fontSize: 22 },
  safetyNote: { textAlign: "center", color: C.muted, fontSize: 12, paddingBottom: 8 },

  modalShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(12,20,15,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    backgroundColor: C.white,
    borderRadius: 28,
    padding: 25,
    width: "100%",
    maxWidth: 390,
    alignItems: "stretch",
  },
  modalTitle: { color: C.text, fontSize: 24, fontWeight: "800", marginBottom: 9, textAlign: "center" },
  modalDescription: { color: C.muted, fontSize: 15, lineHeight: 22, textAlign: "center", marginBottom: 20 },
  pickupCode: {
    color: C.green,
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: 1.2,
    textAlign: "center",
    paddingVertical: 19,
    backgroundColor: C.pale,
    borderRadius: 18,
    marginBottom: 20,
  },
  markReturned: { padding: 13, alignItems: "center" },
  markReturnedText: { color: C.green, fontWeight: "700" },

  myItemsContent: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 20 },
  listHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 },
  pageTitle: { color: C.text, fontSize: 30, fontWeight: "800", letterSpacing: -0.8 },
  segment: { flexDirection: "row", backgroundColor: C.pale, borderRadius: 22, padding: 5, marginBottom: 20 },
  segmentOption: { flex: 1, borderRadius: 17, alignItems: "center", justifyContent: "center", paddingVertical: 15 },
  segmentSelected: { backgroundColor: C.white, elevation: 2 },
  segmentText: { color: C.muted, fontWeight: "700", fontSize: 16 },
  segmentTextSelected: { color: C.text },
  itemCard: { backgroundColor: C.white, borderColor: C.border, borderWidth: 1.3, borderRadius: 28, padding: 16, marginBottom: 16 },
  itemHeading: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 15 },
  iconTile: { width: 58, height: 58, borderRadius: 20, backgroundColor: C.amberPale, alignItems: "center", justifyContent: "center" },
  tileIcon: { color: "#95652B", fontSize: 30 },
  itemTitleWrap: { flex: 1 },
  itemTitle: { color: C.text, fontSize: 15, fontWeight: "800", marginBottom: 4 },
  itemSubtitle: { color: C.muted, fontSize: 12, lineHeight: 17 },
  lostBadge: { backgroundColor: C.amber, paddingHorizontal: 9, paddingVertical: 7, borderRadius: 12 },
  lostBadgeText: { color: "#3C2C16", fontSize: 11, fontWeight: "800" },
  itemNote: { color: C.muted, fontSize: 13, lineHeight: 19, marginBottom: 12 },
  itemButtons: { flexDirection: "row", gap: 9 },
  itemButton: { flex: 1 },
  emptyText: { color: C.muted, textAlign: "center", padding: 30 },

  bottomNav: {
    minHeight: 78,
    paddingTop: 7,
    paddingBottom: Platform.OS === "ios" ? 19 : 8,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: "#E2E9E0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  navTab: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 },
  navIcon: { fontSize: 26, color: C.muted, height: 30 },
  navLabel: { fontSize: 11, color: C.muted },
  navActive: { color: C.green, fontWeight: "800" },
  reportNav: { width: 65, alignItems: "center", justifyContent: "center", marginTop: -15 },
  reportPlus: {
    backgroundColor: C.green,
    color: C.white,
    width: 48,
    height: 48,
    borderRadius: 18,
    textAlign: "center",
    textAlignVertical: "center",
    fontSize: 30,
    overflow: "hidden",
    elevation: 4,
  },

  simplePage: { flex: 1, backgroundColor: C.background, paddingHorizontal: 20, paddingTop: 25 },
  simpleIcon: {
    alignSelf: "center",
    marginTop: 70,
    width: 125,
    height: 125,
    borderRadius: 45,
    backgroundColor: C.mint,
    alignItems: "center",
    justifyContent: "center",
  },
  simpleIconText: { color: C.green, fontSize: 70 },
  simpleHeading: { color: C.text, fontSize: 24, fontWeight: "800", textAlign: "center", marginTop: 28 },
  simpleDescription: { color: C.muted, fontSize: 16, lineHeight: 25, textAlign: "center", marginTop: 12, marginBottom: 25, paddingHorizontal: 10 },
});
