import { memo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useThemeColors } from "@/hooks/useThemeColors";
import { fontSize, radius, spacing } from "@/theme/tokens";
import { CatalogSeries } from "@/utils/buildCatalog";

type Props = {
  series: CatalogSeries;
  onOpen: (title: string, volume: number) => void;
};

function CatalogItem({ series, onOpen }: Props) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [expanded, setExpanded] = useState(false);
  const count = series.volumes.length;

  return (
    <View style={styles.item}>
      <Pressable
        onPress={() => setExpanded((prev) => !prev)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={series.name}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
      >
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {series.name}
          </Text>
          <Text style={styles.count}>
            {count} {count > 1 ? "volumes" : "volume"}
          </Text>
        </View>
        <Ionicons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={colors.altText}
        />
      </Pressable>

      {expanded && (
        <View style={styles.volumes}>
          {series.volumes.map((volume) => (
            <Pressable
              key={volume}
              onPress={() => onOpen(series.name, volume)}
              accessibilityRole="button"
              accessibilityLabel={`${series.name} volume ${volume}`}
              style={({ pressed }) => [styles.volume, pressed && styles.pressed]}
            >
              <Text style={styles.volumeText}>{volume}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

export default memo(CatalogItem);

function createStyles(colors: ReturnType<typeof useThemeColors>) {
  return StyleSheet.create({
    item: {
      backgroundColor: colors.bg2,
      borderRadius: radius.md,
      padding: spacing.md,
      gap: spacing.md,
    },
    header: { flexDirection: "row", alignItems: "center", gap: spacing.md },
    info: { flex: 1, gap: spacing.xs },
    name: { color: colors.onBg, fontSize: fontSize.md, fontWeight: "600" },
    count: { color: colors.altText, fontSize: fontSize.xs, fontWeight: "500" },
    volumes: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    volume: {
      minWidth: 44,
      height: 44,
      paddingHorizontal: spacing.sm,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    volumeText: {
      color: colors.onBg,
      fontSize: fontSize.sm,
      fontWeight: "600",
    },
    pressed: { opacity: 0.6 },
  });
}
