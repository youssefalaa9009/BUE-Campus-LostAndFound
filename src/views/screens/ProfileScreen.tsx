import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronDown, ChevronRight, UserRound } from "lucide-react-native";
import NavBar from "@/views/components/NavBar";
import { useProfileViewModel } from "@/viewmodels/useProfileViewModel";
import colors from "@/constants/colors";

export default function ProfileScreen() {
  const vm = useProfileViewModel();

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {vm.user ? (
          <>
            <View style={styles.header}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{vm.initial}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{vm.user.name}</Text>
                <Text style={styles.subtitle}>{vm.subtitle}</Text>
                {vm.user.verified && (
                  <View style={styles.verifiedPill}>
                    <Text style={styles.verifiedText}>Verified BUE account</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.statsRow}>
              {vm.stats.map((stat) => (
                <View key={stat.label} style={styles.statCard}>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Notifications</Text>
            <View style={styles.group}>
              {vm.notificationRows.map((row, index) => (
                <View
                  key={row.key}
                  style={[styles.row, index < vm.notificationRows.length - 1 && styles.rowDivider]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{row.title}</Text>
                    <Text style={styles.rowSubtitle}>{row.subtitle}</Text>
                  </View>
                  <Switch
                    value={row.enabled}
                    onValueChange={(value) => vm.toggleSetting(row.key, value)}
                    trackColor={{ false: colors.line, true: colors.primary }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor={colors.line}
                    accessibilityLabel={row.title}
                  />
                </View>
              ))}
            </View>
          </>
        ) : (
          <View style={styles.signedOutCard}>
            <View style={styles.signedOutIcon}>
              <UserRound size={30} color={colors.primary} />
            </View>
            <Text style={styles.signedOutTitle}>You're not signed in</Text>
            <Text style={styles.signedOutText}>
              Sign in with your BUE account to report items, get match alerts and chat with finders.
            </Text>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={vm.signIn}
              accessibilityRole="button"
            >
              <Text style={styles.primaryButtonText}>Sign in</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.sectionLabel}>App</Text>
        <View style={styles.group}>
          <View style={[styles.row, styles.rowDivider]}>
            <Text style={[styles.rowTitle, { flex: 1 }]}>Language</Text>
            <Text style={styles.rowValue}>{vm.language}</Text>
          </View>
          {vm.user && (
            <View style={[styles.row, styles.rowDivider]}>
              <Text style={[styles.rowTitle, { flex: 1 }]}>Saved drafts</Text>
              <Text style={styles.rowValue}>{vm.draftsLabel}</Text>
            </View>
          )}
          <TouchableOpacity
            style={styles.row}
            onPress={vm.toggleHelp}
            accessibilityRole="button"
            accessibilityState={{ expanded: vm.helpOpen }}
          >
            <Text style={[styles.rowTitle, { flex: 1 }]}>Help & feedback</Text>
            {vm.helpOpen ? (
              <ChevronDown size={18} color={colors.muted} />
            ) : (
              <ChevronRight size={18} color={colors.muted} />
            )}
          </TouchableOpacity>
          {vm.helpOpen && (
            <View style={styles.helpBody}>
              <Text style={styles.helpText}>
                Lost something? Report it as lost and we'll alert you when a matching item is posted.
              </Text>
              <Text style={styles.helpText}>
                Found something? Report it as found, or hand it in at the campus security desk.
              </Text>
              <Text style={styles.helpText}>
                Pickups use a one-time code, so only the real owner can collect an item.
              </Text>
            </View>
          )}
        </View>

        {vm.user && (
          <TouchableOpacity
            style={styles.signOutButton}
            onPress={vm.signOut}
            accessibilityRole="button"
          >
            <Text style={styles.signOutText}>Sign out</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
      <NavBar activeTab="Profile" onTabPress={vm.goToTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 25,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 18,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
  },
  name: {
    fontSize: 26,
    fontWeight: "900",
    color: colors.ink,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  verifiedPill: {
    alignSelf: "flex-start",
    backgroundColor: colors.mint,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    marginTop: 6,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 22,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    padding: 12,
    minHeight: 96,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "900",
    color: colors.ink,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.muted,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.muted,
    marginBottom: 8,
  },
  group: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    paddingHorizontal: 14,
    marginBottom: 22,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 58,
    paddingVertical: 10,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.ink,
  },
  rowSubtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  rowValue: {
    fontSize: 13,
    color: colors.muted,
  },
  helpBody: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingVertical: 12,
    gap: 8,
  },
  helpText: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.ink,
  },
  signOutButton: {
    height: 56,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface2,
    alignItems: "center",
    justifyContent: "center",
  },
  signOutText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.ink,
  },
  signedOutCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 22,
    padding: 20,
    alignItems: "center",
    marginBottom: 22,
  },
  signedOutIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.mint,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  signedOutTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.ink,
    marginBottom: 6,
  },
  signedOutText: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
    textAlign: "center",
    marginBottom: 16,
  },
  primaryButton: {
    alignSelf: "stretch",
    height: 50,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
