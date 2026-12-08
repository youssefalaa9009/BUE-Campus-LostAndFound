import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import colors from "@/constants/colors";
import BackButton from "@/views/components/BackButton";
import { useChatsViewModel } from "@/viewmodels/useChatsViewModel";

export default function ChatsScreen() {
    const vm = useChatsViewModel();

    return (
        <SafeAreaView className="flex-1 bg-surface">
            <ScrollView contentContainerClassName="px-5 pb-10 gap-4">

                {/* header - youssef241784 */}
                <View className="flex-row items-center gap-3 pt-2">
                    <BackButton onPress={vm.goBack} />
                    <Text className="text-2xl font-bold text-ink">Chats</Text>
                </View>

                {vm.loading && <Text className="text-muted">Loading chats...</Text>}
                {vm.loadError && (
                    <Pressable onPress={vm.retry}>
                        <Text className="text-red-600">Couldn't load your chats. Tap to try again.</Text>
                    </Pressable>
                )}
                {vm.empty && <Text className="text-muted">No chats yet. A chat starts when you claim an item or message someone about their post.</Text>}

                {/* one row per item chat - youssef241784 */}
                {vm.chats.map((chat) => (
                    <Pressable
                        key={chat.itemId}
                        onPress={() => vm.openChat(chat.itemId, chat.itemName)}
                        className="flex-row items-center gap-3 bg-white border border-line rounded-3xl p-4"
                    >
                        <View className="size-12 rounded-2xl bg-mint items-center justify-center">
                            <chat.icon size={22} color={colors.primary} />
                        </View>
                        <View className="flex-1 gap-1">
                            <Text className="font-semibold text-ink">{chat.otherName} · {chat.itemName}</Text>
                            <Text className="text-sm text-muted" numberOfLines={1}>{chat.lastText}</Text>
                        </View>
                        <Text className="text-xs text-muted">{chat.lastTime}</Text>
                    </Pressable>
                ))}

            </ScrollView>
        </SafeAreaView>
    );
}
