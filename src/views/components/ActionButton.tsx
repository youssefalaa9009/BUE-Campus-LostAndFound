import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { palette as C } from "@/constants/palette";

type Props = {
  title: string;
  onPress: () => void;
  light?: boolean;
  compact?: boolean;
};

export default function ActionButton({ title, onPress, light = false, compact = false }: Props) {
  return (
    // touchableopacity with a normal style array, the style function on pressable lost the green background - youssef241784
    <TouchableOpacity accessibilityRole="button" onPress={onPress} activeOpacity={0.75} style={[styles.button, light && styles.buttonLight, compact && styles.buttonCompact]}>
      <Text style={[styles.buttonText, light && styles.buttonTextLight, compact && styles.buttonTextCompact]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: C.green, borderRadius: 23, minHeight: 58, paddingHorizontal: 20, paddingVertical: 15, alignItems: "center", justifyContent: "center" },
  buttonLight: { backgroundColor: C.pale },
  buttonCompact: { minHeight: 44, borderRadius: 18, paddingHorizontal: 15, paddingVertical: 10 },
  buttonText: { color: C.white, fontSize: 18, fontWeight: "700" },
  buttonTextLight: { color: C.green },
  buttonTextCompact: { fontSize: 15 },
});
