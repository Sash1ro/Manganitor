import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "@/hooks/useThemeColors";
import { fontSize, spacing } from "@/theme/tokens";
import { SeriesCount } from "@/utils/computeStats";

/** Barres horizontales, à l'échelle de la série la plus scannée. */
export default function TopSeries({ series }: { series: SeriesCount[] }) {
  const colors = useThemeColors();
  const max = Math.max(...series.map((s) => s.count), 1);

  return (
    <View style={styles.list}>
      {series.map(({ name, count }) => (
        <View
          key={name}
          accessible
          accessibilityLabel={`${name}: ${count} ${count > 1 ? "scans" : "scan"}`}
          style={styles.row}
        >
          <View style={styles.labels}>
            <Text
              style={[styles.name, { color: colors.onBg }]}
              numberOfLines={1}
            >
              {name}
            </Text>
            <Text style={[styles.count, { color: colors.altText }]}>
              {count}
            </Text>
          </View>
          <View
            style={[
              styles.bar,
              { width: `${(count / max) * 100}%`, backgroundColor: colors.main },
            ]}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.lg },
  row: { gap: 6 },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  name: { flex: 1, fontSize: fontSize.sm, fontWeight: "600" },
  count: { fontSize: fontSize.sm, fontWeight: "600" },
  bar: {
    height: 8,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
});
