import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "@/hooks/useThemeColors";
import { fontSize, radius, spacing } from "@/theme/tokens";

type Props = { label: string; value: string };

export default function StatTile({ label, value }: Props) {
  const colors = useThemeColors();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[styles.tile, { backgroundColor: colors.bg2 }]}
    >
      <Text style={[styles.value, { color: colors.onBg }]}>{value}</Text>
      <Text style={[styles.label, { color: colors.altText }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexGrow: 1,
    flexBasis: "45%",
    padding: spacing.lg,
    borderRadius: radius.md,
    gap: spacing.xs,
  },
  value: { fontSize: 26, fontWeight: "700" },
  label: { fontSize: fontSize.sm },
});
