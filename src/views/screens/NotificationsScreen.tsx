import { Pressable, ScrollView, StatusBar, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNotificationsViewModel } from "@/viewmodels/useNotificationsViewModel";
import BackButton from "@/views/components/BackButton";
import {
    Bell,
    Check,
    Headphones,
    Link2,
    MapPin,
    ShieldCheck,
} from "lucide-react-native";
import colors from "@/constants/colors";
import { EarlierNotificationType } from "@/services/notificationsService";

const EARLIER_ICONS = {
  check: { icon: Check, color: colors.primary, background: "bg-mint" },
  security: { icon: ShieldCheck, color: colors.accentInk, background: "bg-accentSoft" },
  location: { icon: MapPin, color: colors.ink, background: "bg-surface2" },
  reminder: { icon: Bell, color: colors.ink, background: "bg-surface2" },
} as const;

function AlertChip({ label }: { label: string }) {
  return (
    <View className="rounded-full bg-accentSoft px-3.5 py-2">
      <Text className="text-[13px] font-bold text-accentInk">{label}</Text>
    </View>
  );
}

function ReasonChip({ label }: { label: string }) {
  return (
    <View className="rounded-full bg-surface2 px-3 py-1.5">
      <Text className="text-[11px] font-semibold text-ink">{label}</Text>
    </View>
  );
}

function EarlierNotification({
  type,
  message,
  when,
  isLast,
}: {
  type: EarlierNotificationType;
  message: string;
  when: string;
  isLast: boolean;
}) {
  const { icon: Icon, color, background } = EARLIER_ICONS[type];
  return (
    <View
      className={`flex-row items-start gap-3.5 py-3.5 ${isLast ? "" : "border-b border-line"}`}
    >
      <View className={`h-11 w-11 items-center justify-center rounded-xl ${background}`}>
        <Icon size={19} color={color} strokeWidth={2} />
      </View>
      <View className="flex-1">
        <Text className="text-[14px] font-bold leading-5 text-ink">
          {message}
        </Text>
        <Text className="mt-1 text-[11px] text-muted">{when}</Text>
      </View>
    </View>
  );
}

export default function NotificationsScreen() {
  const vm = useNotificationsViewModel();

  return (
    <SafeAreaView className="flex-1 bg-surface" edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-5 flex-row items-center gap-3">
          <BackButton onPress={vm.goBack} />
          <Text className="flex-1 text-[26px] font-black tracking-tight text-ink" numberOfLines={1}>
            Notifications
          </Text>
          <Pressable
            onPress={vm.markAllAsRead}
            disabled={!vm.unread}
            accessibilityRole="button"
            accessibilityState={{ disabled: !vm.unread }}
            className={`rounded-2xl bg-surface2 px-4 py-2 ${vm.unread ? "" : "opacity-50"}`}
          >
            <Text className="text-center text-[12px] font-bold leading-4 text-ink">
              {vm.unread ? "Mark all as\nread" : "All\nread"}
            </Text>
          </Pressable>
        </View>

        <Text className="mb-2.5 text-[13px] text-muted">
          Match alerts are on for
        </Text>
        <View className="mb-2.5 flex-row flex-wrap gap-2">
          {vm.alerts.map((alert) => <AlertChip key={alert} label={alert} />)}
        </View>
        <Pressable
          onPress={vm.newAlert}
          accessibilityRole="button"
          className="mb-6 self-start rounded-full border border-dashed border-muted px-3.5 py-2"
        >
          <Text className="text-[12px] font-semibold text-ink">+ New alert</Text>
        </Pressable>

        {vm.match && (
          <View className="mb-7 rounded-[22px] border border-primary bg-white p-4">
            <View className="mb-3.5 flex-row items-center justify-between">
              <Text className="text-[15px] font-extrabold text-ink">Possible match</Text>
              <Text className="text-[11px] text-muted">{vm.match.time}</Text>
            </View>
            <View className="mb-3.5 flex-row items-start">
              <View className="flex-1">
                <View className="h-[90px] items-center justify-center rounded-2xl bg-accentSoft">
                  <Headphones size={26} color={colors.accentInk} strokeWidth={1.8} />
                </View>
                <Text className="mt-2.5 text-[11px] text-muted">Your alert</Text>
                <Text className="mt-0.5 text-[13px] font-bold leading-[18px] text-ink">
                  {vm.match.alertText}
                </Text>
              </View>
              <View className="mx-2 mt-[26px] h-[38px] w-[38px] items-center justify-center rounded-full bg-primary">
                <Link2 size={16} color="#ffffff" strokeWidth={2.2} />
              </View>
              <View className="flex-1">
                <View className="h-[90px] items-center justify-center rounded-2xl bg-mint">
                  <Headphones size={26} color={colors.primary} strokeWidth={1.8} />
                </View>
                <Text className="mt-2.5 text-[11px] text-muted">Found item</Text>
                <Text className="mt-0.5 text-[13px] font-bold leading-[18px] text-ink">
                  {vm.match.foundText}
                </Text>
              </View>
            </View>
            <View className="mb-4 flex-row flex-wrap gap-1.5">
              {vm.match.reasons.map((reason) => <ReasonChip key={reason} label={reason} />)}
            </View>
            <View className="flex-row gap-2.5">
              <Pressable
                onPress={vm.notMine}
                accessibilityRole="button"
                className="h-12 flex-1 items-center justify-center rounded-2xl border border-line bg-white"
              >
                <Text className="text-[14px] font-bold text-ink">Not mine</Text>
              </Pressable>
              <Pressable
                onPress={vm.viewMatchedItem}
                accessibilityRole="button"
                className="h-12 flex-1 items-center justify-center rounded-2xl bg-primary"
              >
                <Text className="text-[14px] font-bold text-white">View item</Text>
              </Pressable>
            </View>
          </View>
        )}

        <Text className="mb-1 text-[20px] font-extrabold text-ink">Earlier</Text>
        {vm.earlier.map((n, index) => (
          <EarlierNotification
            key={n.id}
            type={n.type}
            message={n.message}
            when={n.when}
            isLast={index === vm.earlier.length - 1}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
