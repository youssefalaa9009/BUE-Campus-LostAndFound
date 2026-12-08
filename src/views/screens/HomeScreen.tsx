import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Bell, Headphones, MessageCircle, Search, Filter, X } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import NavBar from "@/views/components/NavBar";
import { useHomeViewModel } from "@/viewmodels/useHomeViewModel";
import colors from "@/constants/colors";

export default function HomeScreen() {
  const vm = useHomeViewModel();

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.greeting}>{vm.greeting}</Text>
            <Text style={styles.heading}>What are you{"\n"}looking for?</Text>
          </View>

          {/* chats button next to the bell - youssef241784 */}
          <TouchableOpacity
            style={[styles.notificationButton, { marginRight: 10 }]}
            onPress={vm.openChats}
            accessibilityRole="button"
            accessibilityLabel="Chats"
          >
            <MessageCircle size={22} color={colors.ink}/>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.notificationButton}
            onPress={vm.openNotifications}
            accessibilityRole="button"
            accessibilityLabel={vm.hasUnread ? "Notifications, unread" : "Notifications"}
          >
           <Bell size={22} color={colors.ink}/>
            {vm.hasUnread && <View style={styles.notificationDot} />}
          </TouchableOpacity>
        </View>
        <View style={styles.searchContainer}>
          <Search size={17} color={colors.primary}/>
          <TextInput
            style={styles.searchInput}
            placeholder="Search items, e.g keys"
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            value={vm.search}
            onChangeText={vm.setSearch}
            autoCorrect={false}
          />
          {vm.search !== "" && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={vm.clearSearch}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <X size={16} color={colors.muted} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.filterButton, (vm.filtersOpen || vm.filtersActive) && styles.filterButtonActive]}
            onPress={vm.toggleFilters}
            accessibilityRole="button"
            accessibilityLabel="Filters"
            accessibilityState={{ expanded: vm.filtersOpen }}
          >
            <Filter size={17} color={vm.filtersOpen || vm.filtersActive ? "#FFFFFF" : colors.primary} />
          </TouchableOpacity>
        </View>
        {vm.filtersOpen && (
          <View style={styles.filterPanel}>
            <Text style={styles.filterLabel}>Found within</Text>
            <View style={styles.filterOptions}>
              {vm.dateRanges.map((range) => (
                <TouchableOpacity
                  key={range.label}
                  style={range.selected ? styles.activeCategory : styles.category}
                  onPress={() => vm.selectDays(range.days)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: range.selected }}
                >
                  <Text style={range.selected ? styles.activeCategorytext : styles.categoryText}>
                    {range.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
        {vm.hasMatch && (
        <TouchableOpacity
          style={styles.matchCard}
          onPress={vm.openMatches}
          accessibilityRole="button"
        >
          <View style={styles.matchIconBox}>
            <Headphones size={25} color={colors.primary}/>
          </View>
          <View style={styles.matchTextContainer}>
            <Text style={styles.matchTitle}>We found a possible match.</Text>
            <Text style={styles.matchDescription}>
              For your {vm.matchFor}
            </Text>
          </View>
          <View style={styles.viewButton}>
            <Text style={styles.viewButtonText}>View</Text>
          </View>
        </TouchableOpacity>
        )}
        <ScrollView
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryContainer}
        >
          {vm.categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={category.selected ? styles.activeCategory : styles.category}
              onPress={() => vm.selectCategory(category.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: category.selected }}
            >
              <Text style={category.selected ? styles.activeCategorytext : styles.categoryText}>
                {category.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recently found</Text>
          <TouchableOpacity onPress={vm.openMap}>
            <Text style={styles.mapLink}>See on map</Text>
          </TouchableOpacity>
        </View>
        {vm.items.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No items found</Text>
            <Text style={styles.emptyText}>
              Try another search, category or date range.
            </Text>
          </View>
        ) : (
          <View style={styles.itemsGrid}>
            {vm.items.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.itemsCard}
                onPress={() => vm.openItem(item.id)}
                accessibilityRole="button"
                accessibilityLabel={`${item.name}, ${item.place}, ${item.time}`}
              >
                <View style={styles.itemImage}>
                  <item.icon size={36} color={colors.primary}/>
                </View>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemLocation}>{item.place}</Text>
                <Text style={styles.itemTime}>{item.time}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
      <NavBar
        activeTab="Home"
        onTabPress={vm.goToTab}
      />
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
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },
  headerText: {
    flex: 1,
  },
  greeting: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.ink,
    lineHeight: 31,
  },
  heading: {
    fontSize: 28,
    fontWeight: "900",
    color: colors.ink,
    lineHeight: 31,
  },
  notificationButton: {
    width: 45,
    height: 45,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  notificationDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    height: 50,
    paddingLeft: 14,
    paddingRight: 5,
    marginBottom: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 8,
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.mint,
    justifyContent: "center",
    alignItems: "center",
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
  },
  clearButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  filterPanel: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 12,
    marginTop: -8,
    marginBottom: 18,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.ink,
    marginBottom: 8,
  },
  filterOptions: {
    flexDirection: "row",
    gap: 8,
  },
  emptyState: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 22,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.ink,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 12,
    color: colors.muted,
    textAlign: "center",
  },
  matchCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 24,
    padding: 15,
    minHeight: 105,
    marginBottom: 18,
  },
  matchIconBox: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  matchIcon: {
    fontSize: 25,
    color: colors.primary,
  },
  matchTextContainer: {
    flex: 1,
    paddingRight: 8,
  },
  matchTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#FFFFFF",
    lineHeight: 19,
  },
  matchDescription: {
    fontSize: 13,
    color: colors.mint,
    marginTop: 5,
    lineHeight: 17,
  },
  viewButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  viewButtonText: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: 13,
  },
  categoryScroll: {
    marginBottom: 24,
  },
  categoryContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingRight: 5,
  },
  activeCategory: {
    backgroundColor: colors.ink,
    borderRadius: 25,
    paddingHorizontal: 17,
    paddingVertical: 11,
  },
  activeCategorytext: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  category: {
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  categoryText: {
    color: colors.ink,
    fontSize: 13,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: colors.ink,
  },
  mapLink: {
    fontSize: 12,
    color: colors.primary,
    textDecorationLine: "underline",
    fontWeight: "600",
  },
  itemsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  itemsCard: {
    width: "48.5%",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 7,
    paddingBottom: 12,
  },
  itemImage: {
    height: 98,
    backgroundColor: colors.mint,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 9,
  },
  itemIcon: {
    fontSize: 36,
    color: colors.primary,
  },
  itemName: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.ink,
    marginHorizontal: 4,
    marginBottom: 4,
  },
  itemLocation: {
    fontSize: 11,
    color: colors.muted,
    marginHorizontal: 4,
    marginBottom: 4,
  },
  itemTime: {
    fontSize: 11,
    color: colors.muted,
    marginHorizontal: 4,
  },
});
