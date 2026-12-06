import {
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import { CameraView } from "expo-camera";
import { Check, Clock } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePickupViewModel } from "@/viewmodels/usePickupViewModel";
import BackButton from "@/views/components/BackButton";
import colors from "@/constants/colors";

export default function PickupScreen() {
  const vm = usePickupViewModel();

  if (vm.returned) {
    return (
      <SafeAreaView style={[styles.container, styles.successContainer]}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.successIcon}>
          <Check size={34} color="#FFFFFF" strokeWidth={3} />
        </View>
        <Text style={styles.successTitle}>Item returned</Text>
        <Text style={styles.successText}>
          Thank you for returning it. The post is now closed.
        </Text>
        <TouchableOpacity
          style={styles.successButton}
          onPress={vm.backToHome}
          accessibilityRole="button"
        >
          <Text style={styles.successButtonText}>Back to home</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <BackButton onPress={vm.goBack} />
          <Text style={styles.headerTitle}>Pickup</Text>
        </View>
        <View style={styles.roleContainer}>
          <Text style={styles.prototypeText}>
            Prototype only: preview each side
          </Text>
          <View style={styles.roleSwitch}>
            <TouchableOpacity
              style={[
                styles.roleButton,
                vm.selectedRole === "Owner" && styles.selectedRole,
              ]}
              onPress={() => vm.selectRole("Owner")}
            >
              <Text
                style={[
                  styles.roleText,
                  vm.selectedRole === "Owner" && styles.selectedRoleText,
                ]}
              >
                Owner
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.roleButton,
                vm.selectedRole === "Finder" && styles.selectedRole,
              ]}
              onPress={() => vm.selectRole("Finder")}
            >
              <Text
                style={[
                  styles.roleText,
                  vm.selectedRole === "Finder" && styles.selectedRoleText,
                ]}
              >
                Finder
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.description}>
          {vm.description}
        </Text>
        {vm.isOwner ? (
          <>
            <View style={[styles.qrContainer, vm.expired && styles.qrExpired]}>
              <QRCode
                value={vm.qrValue}
                size={150}
                backgroundColor="#FFFFFF"
                color="#111111"
              />
            </View>
            <TouchableOpacity
              onPress={vm.shareCode}
              disabled={vm.expired}
              accessibilityRole="button"
              accessibilityLabel={`Share pickup code ${vm.pickupCode}`}
            >
              <Text style={[styles.scanHelp, styles.shareLink]}>Can't scan? Share this code</Text>
              <Text style={[styles.pickupCode, vm.expired && styles.pickupCodeExpired]}>{vm.pickupCode}</Text>
            </TouchableOpacity>
            <View style={styles.expiryNotice}>
              <Clock size={17} color={colors.primary} />
              <Text style={[styles.expiryText, { flex: 1 }]}>{vm.expiryLabel}</Text>
              {vm.expired && (
                <TouchableOpacity onPress={vm.regenerateCode} accessibilityRole="button">
                  <Text style={styles.newCodeText}>Get a new code</Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        ) : (
          <>
            <View style={styles.scanner}>
              {vm.hasCameraPermission ? (
                <CameraView
                  style={StyleSheet.absoluteFill}
                  facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                  onBarcodeScanned={vm.onBarcodeScanned}
                />
              ) : (
                <TouchableOpacity
                  style={styles.allowCameraButton}
                  onPress={vm.requestCameraPermission}
                  disabled={!vm.canAskCameraPermission}
                  accessibilityRole="button"
                >
                  <Text style={styles.allowCameraText}>
                    {vm.canAskCameraPermission
                      ? "Allow camera to scan"
                      : "Camera is off. Turn it on in Settings or enter the code."}
                  </Text>
                </TouchableOpacity>
              )}
              <View pointerEvents="none" style={[styles.corner, styles.cornerTopLeft]} />
              <View pointerEvents="none" style={[styles.corner, styles.cornerTopRight]} />
              <View pointerEvents="none" style={[styles.corner, styles.cornerBottomLeft]} />
              <View pointerEvents="none" style={[styles.corner, styles.cornerBottomRight]} />
              {vm.hasCameraPermission && <View pointerEvents="none" style={styles.scanLine} />}
            </View>
            {vm.manualOpen ? (
              <View style={styles.manualRow}>
                <TextInput
                  style={styles.manualInput}
                  value={vm.manualCode}
                  onChangeText={vm.setManualCode}
                  placeholder="4-digit code"
                  placeholderTextColor={colors.muted}
                  keyboardType="number-pad"
                  maxLength={4}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={vm.submitManualCode}
                  accessibilityLabel="Pickup code"
                />
                <TouchableOpacity
                  style={[styles.confirmButton, vm.manualCode.length < 4 && styles.confirmButtonDisabled]}
                  onPress={vm.submitManualCode}
                  disabled={vm.manualCode.length < 4}
                  accessibilityRole="button"
                >
                  <Text style={styles.confirmButtonText}>Confirm</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.manualButton}
                onPress={vm.openManual}
                accessibilityRole="button"
              >
                <Text style={styles.manualButtonText}>Enter code manually</Text>
              </TouchableOpacity>
            )}
          </>
        )}
        {vm.error !== "" && (
          <Text style={styles.errorText} accessibilityLiveRegion="polite">
            {vm.error}
          </Text>
        )}
        <View style={styles.stepsCard}>
          {vm.steps.map((step, index) => (
            <View key={step} style={styles.stepRow}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
        {!vm.isOwner && (
          <TouchableOpacity
            style={styles.simulateButton}
            onPress={vm.simulateScan}
            accessibilityRole="button"
          >
            <Text style={styles.prototypeText}>Prototype only: simulate a scan</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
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
    marginBottom: 18,
    gap: 10,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.ink,
  },
  roleContainer: {
    borderWidth: 1,
    borderColor: colors.muted,
    borderStyle: "dashed",
    borderRadius: 14,
    padding: 7,
    paddingTop: 4,
    marginBottom: 12,
  },
  prototypeText: {
    fontSize: 9,
    color: colors.ink,
    textAlign: "center",
    marginBottom: 6,
  },
  roleSwitch: {
    flexDirection: "row",
    backgroundColor: colors.surface2,
    borderRadius: 10,
    padding: 3,
  },
  roleButton: {
    flex: 1,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
  },
  selectedRole: {
    backgroundColor: "#FFFFFF",
    elevation: 2,
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  roleText: {
    fontSize: 11,
    color: colors.ink,
  },
  selectedRoleText: {
    fontWeight: "600",
    color: colors.ink,
  },
  description: {
    fontSize: 11,
    lineHeight: 17,
    color: colors.muted,
    textAlign: "center",
    marginHorizontal: 2,
    marginBottom: 12,
  },
  qrContainer: {
    alignSelf: "center",
    width: 177,
    height: 177,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: colors.muted,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 7 },
    marginBottom: 10,
  },
  scanHelp: {
    fontSize: 9,
    color: colors.muted,
    textAlign: "center",
    marginBottom: 3,
  },
  pickupCode: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 3,
    color: colors.primary,
    textAlign: "center",
    marginBottom: 12,
  },
  expiryNotice: {
    height: 34,
    borderRadius: 13,
    backgroundColor: colors.accentSoft,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 11,
    marginBottom: 12,
  },
  expiryText: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.accentInk,
  },
  stepsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 9,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    minHeight: 18,
  },
  stepNumber: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.mint,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumberText: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.primary,
  },
  stepText: {
    flex: 1,
    fontSize: 10,
    color: colors.ink,
  },
  qrExpired: {
    opacity: 0.25,
  },
  shareLink: {
    textDecorationLine: "underline",
  },
  pickupCodeExpired: {
    color: colors.muted,
    textDecorationLine: "line-through",
  },
  newCodeText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.primary,
    textDecorationLine: "underline",
  },
  scanner: {
    alignSelf: "center",
    width: 177,
    height: 177,
    borderRadius: 16,
    backgroundColor: colors.ink,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  allowCameraButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  allowCameraText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
    textDecorationLine: "underline",
  },
  corner: {
    position: "absolute",
    width: 28,
    height: 28,
    borderColor: "#FFFFFF",
  },
  cornerTopLeft: { top: 18, left: 18, borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 6 },
  cornerTopRight: { top: 18, right: 18, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 6 },
  cornerBottomLeft: { bottom: 18, left: 18, borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 6 },
  cornerBottomRight: { bottom: 18, right: 18, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 6 },
  scanLine: {
    position: "absolute",
    left: 18,
    right: 18,
    top: "50%",
    height: 2,
    backgroundColor: colors.accent,
  },
  manualButton: {
    height: 40,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  manualButtonText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.ink,
  },
  manualRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  manualInput: {
    flex: 1,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    fontSize: 16,
    letterSpacing: 4,
    color: colors.ink,
  },
  confirmButton: {
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  errorText: {
    fontSize: 11,
    color: colors.accentInk,
    backgroundColor: colors.accentSoft,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 12,
  },
  simulateButton: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: colors.muted,
    borderStyle: "dashed",
    borderRadius: 14,
    paddingVertical: 10,
  },
  successContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  successIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.ink,
    marginBottom: 8,
  },
  successText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
    textAlign: "center",
    marginBottom: 18,
  },
  successButton: {
    alignSelf: "stretch",
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  successButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
