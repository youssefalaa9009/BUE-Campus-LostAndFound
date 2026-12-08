import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";
import { palette as C } from "@/constants/palette";
import ActionButton from "@/views/components/ActionButton";
import Avatar from "@/views/components/Avatar";
import BackButton from "@/views/components/BackButton";
import { useItemDetailsViewModel } from "@/viewmodels/useItemDetailsViewModel";
import colors from "@/constants/colors";

export default function ItemDetailsScreen() {
  const vm = useItemDetailsViewModel();

  return (
    <SafeAreaView style={styles.app} edges={["top"]}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" style={styles.page} contentContainerStyle={styles.detailsContent} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <BackButton onPress={vm.goBack} />
            <Pressable style={styles.circleButton} onPress={vm.share}><Text style={styles.shareIcon}>↥</Text></Pressable>
          </View>
          {/* the first photo of the item, or its category icon if it has none - youssef241784 */}
          {vm.photo
            ? <Image source={{ uri: vm.photo }} style={styles.photo} contentFit="cover" />
            : <View style={styles.keyArt}><vm.categoryIcon size={110} color={C.green} /></View>}
        </View>
        <View style={styles.detailBody}>
          {vm.loading && <Text style={styles.description}>Loading item...</Text>}
          {vm.loadError && <Text style={styles.description}>Couldn't load this item. Go back and try again.</Text>}
          <View style={styles.statusPill}><Text style={styles.statusPillText}>{vm.statusLabel}</Text></View>
          <Text style={styles.detailTitle}>{vm.detailTitle}</Text>
          <View style={styles.infoRow}>
            <View style={styles.infoCard}><Text style={styles.infoLabel}>{vm.placeLabel}</Text><Text style={styles.infoValue}>{vm.place}</Text></View>
            <View style={styles.infoCard}><Text style={styles.infoLabel}>{vm.dateLabel}</Text><Text style={styles.infoValue}>{vm.when}</Text></View>
          </View>
          <Text style={styles.description}>{vm.description}</Text>
          <View style={styles.posterCard}>
            <Avatar letter={vm.posterInitial} />
            <View style={{ flex: 1 }}><Text style={styles.posterName}>Posted by {vm.posterName}</Text><Text style={styles.posterSub}>Verified BUE account</Text></View>
          </View>

          {/* security question: the owner must answer it to claim the item - youssef241784 */}
          {vm.answerOpen && (
            <View style={styles.answerCard}>
              <Text style={styles.posterName}>Security question</Text>
              <Text style={styles.description}>{vm.question}</Text>
              <TextInput value={vm.answer} onChangeText={vm.setAnswer} placeholder="Your answer" placeholderTextColor={C.muted} style={styles.answerInput} />
              {vm.answerError !== "" && <Text style={styles.answerError}>{vm.answerError}</Text>}
              <ActionButton title={vm.checking ? "Checking..." : "Submit answer"} onPress={vm.submitAnswer} />
              <Pressable onPress={vm.closeAnswer}><Text style={styles.cancelText}>Cancel</Text></Pressable>
            </View>
          )}
          <View style={styles.spacerLarge} />
        </View>
        <View style={styles.bottomAction}><ActionButton title={vm.claimLabel} onPress={vm.claim} /></View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  photo: { width: "100%", height: 220, borderRadius: 24 },
  answerCard: { gap: 10, padding: 16, borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: "white", marginTop: 16 },
  answerInput: { height: 48, borderRadius: 16, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 14, color: C.text },
  answerError: { color: "#dc2626", fontSize: 13 },
  cancelText: { color: C.muted, textAlign: "center", paddingVertical: 6 },
  app: { flex: 1, backgroundColor: C.mint },
  page: { flex: 1, backgroundColor: C.background },
  detailsContent: { paddingBottom: 0 },
  hero: { backgroundColor: C.mint, borderBottomLeftRadius: 48, borderBottomRightRadius: 48, minHeight: 405, paddingHorizontal: 24, paddingTop: 18, paddingBottom: 20 },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  circleButton: { width: 56, height: 56, borderRadius: 20, backgroundColor: C.white, alignItems: "center", justifyContent: "center" },
  shareIcon: { color: C.text, fontSize: 29, lineHeight: 34 },
  keyArt: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 270 },
  keyEmoji: { fontSize: 140, color: C.green, transform: [{ rotate: "-42deg" }] },
  dots: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, paddingBottom: 2 },
  dotActive: { width: 28, height: 7, borderRadius: 5, backgroundColor: C.green },
  dot: { width: 8, height: 8, borderRadius: 5, backgroundColor: C.white },
  detailBody: { paddingHorizontal: 24, paddingTop: 24 },
  statusPill: { backgroundColor: C.green, alignSelf: "flex-start", paddingHorizontal: 15, paddingVertical: 8, borderRadius: 15, marginBottom: 12 },
  statusPillText: { color: C.white, fontSize: 15, fontWeight: "700" },
  detailTitle: { fontSize: 30, lineHeight: 37, letterSpacing: -0.8, fontWeight: "800", color: C.text, marginBottom: 23 },
  infoRow: { flexDirection: "row", gap: 12 },
  infoCard: { flex: 1, minHeight: 108, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border, borderRadius: 26, padding: 17 },
  infoLabel: { color: C.muted, fontSize: 15, marginBottom: 4 },
  infoValue: { color: C.text, fontWeight: "700", fontSize: 17, lineHeight: 23 },
  description: { color: C.muted, fontSize: 17, lineHeight: 27, marginTop: 26, marginBottom: 26 },
  posterCard: { backgroundColor: C.pale, borderRadius: 27, padding: 16, flexDirection: "row", alignItems: "center", gap: 14 },
  posterName: { color: C.text, fontSize: 16, fontWeight: "700", marginBottom: 3 },
  posterSub: { color: C.muted, fontSize: 15 },
  spacerLarge: { height: 88 },
  bottomAction: { padding: 18, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: C.background },
});
