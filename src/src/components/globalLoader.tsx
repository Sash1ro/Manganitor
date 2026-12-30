import { View, ActivityIndicator, StyleSheet, Text } from "react-native";
import { useLoadingStore } from "@/stores/useLoadingStore";
import { useThemeColors } from "@/hooks/useThemeColors";

export default function GlobalLoader() {
  const colors = useThemeColors();
  const { isLoading, message } = useLoadingStore();
  if (!isLoading) return null;

  return (
    <View style={styles.overlay}>
      <View style={[styles.box, { backgroundColor: colors.bg2 }]}>
        <ActivityIndicator size="large" color={colors.main} />
        {message ? <Text style={[styles.text, { color: colors.altText }]}>{message}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
    elevation: 9999,
  },
  box: {
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "600",
  },
});
