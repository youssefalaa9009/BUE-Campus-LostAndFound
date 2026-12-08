import { View, Text, TextInput, Pressable, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import colors from "@/constants/colors";
import NavBar from "@/views/components/NavBar";
import BackButton from "@/views/components/BackButton";
import { useCampusMapViewModel } from "@/viewmodels/useCampusMapViewModel";

export default function CampusMapScreen() {
    const vm = useCampusMapViewModel();

    return (
        <SafeAreaView className="flex-1 bg-mapBg" edges={["top", "left", "right"]}>

            {/* map area - youssef241784 */}
            <View className="flex-1">

                {/* google map (google on android, apple maps on ios expo go) - youssef241784 */}
                <MapView
                    style={{ flex: 1 }}
                    provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
                    initialRegion={vm.region}
                    onPress={vm.clearSelection}
                >
                    {vm.markers.map((marker) => {
                        const size = marker.isSelected ? 52 : 40;
                        return (
                            <Marker
                                key={marker.id}
                                coordinate={marker.coordinate}
                                onPress={(e) => {
                                    e.stopPropagation();
                                    vm.selectMarker(marker.id);
                                }}
                            >
                                <View
                                    className={`rounded-full bg-primary items-center justify-center ${marker.isSelected ? "border-4 border-mint" : "border-2 border-white"}`}
                                    style={{ width: size, height: size }}
                                >
                                    {marker.count > 1
                                        ? <Text className="text-white font-bold">{marker.count}</Text>
                                        : <marker.icon size={18} color="white" />}
                                </View>
                            </Marker>
                        );
                    })}
                </MapView>

                {/* list card: a pin with more than one item - youssef241784 */}
                {vm.selectedList && (
                    <View className="absolute left-4 right-4 bottom-4 bg-white rounded-3xl p-4 gap-3 shadow-lg">
                        <View className="self-center w-10 h-1 rounded-full bg-line" />
                        <Text className="text-base font-semibold text-ink">{vm.selectedList.items.length} items at {vm.selectedList.place}</Text>
                        {vm.selectedList.items.map((item) => (
                            <Pressable key={item.id} onPress={() => vm.openListItem(item.id)} className="flex-row items-center gap-3">
                                <View className="size-11 rounded-xl bg-mint items-center justify-center">
                                    <item.icon size={20} color={colors.primary} />
                                </View>
                                <View className="flex-1">
                                    <Text className="font-semibold text-ink">{item.name}</Text>
                                    <Text className="text-sm text-muted">{item.time}</Text>
                                </View>
                            </Pressable>
                        ))}
                    </View>
                )}

                {/* item card: shows the selected pin's item - youssef241784 */}
                {vm.selectedCard && (
                    <View className="absolute left-4 right-4 bottom-4 bg-white rounded-3xl p-4 gap-4 shadow-lg">

                        <View className="self-center w-10 h-1 rounded-full bg-line" />

                        <View className="flex-row items-center gap-4">
                            <View className="size-16 rounded-2xl bg-mint items-center justify-center">
                                <vm.selectedCard.icon size={28} color={colors.primary} />
                            </View>
                            <View className="flex-1 gap-1">
                                <Text className="text-base font-semibold text-ink">{vm.selectedCard.name}</Text>
                                <Text className="text-sm text-muted">{vm.selectedCard.place} - {vm.selectedCard.time}</Text>
                            </View>
                        </View>

                        <View className="flex-row gap-3">
                            <Pressable onPress={vm.viewDetails} className="flex-1 h-12 rounded-2xl border border-line items-center justify-center">
                                <Text className="font-semibold text-ink">View details</Text>
                            </Pressable>
                            <Pressable onPress={vm.claim} className="flex-1 h-12 rounded-2xl bg-primary items-center justify-center">
                                <Text className="font-semibold text-white">Claim this item</Text>
                            </Pressable>
                        </View>

                    </View>
                )}
            </View>

            {/* top (back and search bar) - youssef241784 */}
            <View className="absolute top-16 left-5 right-5 gap-3">
                <View className="flex-row gap-3">
                    <BackButton onPress={vm.goBack} />
                    <TextInput
                        value={vm.search}
                        onChangeText={vm.setSearch}
                        placeholder="Search buildings or items"
                        placeholderTextColor={colors.muted}
                        className="flex-1 h-12 bg-white rounded-2xl px-4 text-ink"
                    />
                </View>

                {/* found items, also shows loading and error - youssef241784 */}
                <View className="self-start flex-row items-center gap-2 bg-white rounded-full px-3 py-2">
                    <View className="size-2.5 rounded-full bg-primary" />
                    <Text className="text-sm font-semibold text-ink">
                        {vm.loading
                            ? "Loading items..."
                            : vm.loadError
                                ? "Couldn't load items"
                                : vm.noResults
                                    ? "No items found"
                                    : `${vm.foundCount} found items - last 7 days`}
                    </Text>
                    {vm.loadError && (
                        <Pressable onPress={vm.retry}>
                            <Text className="text-sm font-semibold text-primary">Retry</Text>
                        </Pressable>
                    )}
                </View>
            </View>

            <NavBar activeTab="Map" onTabPress={vm.goToTab} />

        </SafeAreaView>
    );
}
