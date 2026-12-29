import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import Button from "@/components/button";
import Card from "@/components/card";
import SectionHeader from "@/components/sectionHeader";
import { useDetectionCorrection } from "@/hooks/useDetectionCorrection";
import { useThemeColors } from "@/hooks/useThemeColors";
import { useLoadingStore } from "@/stores/useLoadingStore";
import { fontSize, radius, spacing } from "@/theme/tokens";

/** Les tomes les plus probables du dernier scan ; un appui corrige le résultat. */
export default function MatchCandidates() {
  const colors = useThemeColors();
  const { title, volume } = useLocalSearchParams<{
    title?: string;
    volume?: string;
  }>();
  const { detection, correct, reject } = useDetectionCorrection();
  const isLoading = useLoadingStore((s) => s.isLoading);

  const isCurrent =
    detection?.universe === title && detection?.tome === volume;
  const candidates = detection?.candidates ?? [];
  if (!isCurrent || candidates.length < 2) return null;

  return (
    <Card>
      <SectionHeader icon="podium-outline" title="Best matches" />
      <Text style={[styles.hint, { color: colors.altText }]}>
        Wrong result? Select the right volume.
      </Text>

      <View style={styles.list}>
        {candidates.map((candidate) => {
          const { universe, tome, similarity } = candidate;
          const selected = universe === title && tome === volume;

          return (
            <Pressable
              key={`${universe}-${tome}`}
              disabled={selected || isLoading}
              onPress={() => correct(candidate)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={`${universe} volume ${tome}`}
              style={({ pressed }) => [
                styles.item,
                { borderColor: selected ? colors.main : colors.border },
                selected && { backgroundColor: colors.subtle },
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.info}>
                <Text
                  style={[styles.name, { color: colors.onBg }]}
                  numberOfLines={1}
                >
                  {universe}
                </Text>
                <Text style={[styles.volume, { color: colors.altText }]}>
                  Volume {tome}
                </Text>
              </View>
              <Text style={[styles.score, { color: colors.onBg }]}>
                {(similarity * 100).toFixed(1)}%
              </Text>
              <Ionicons
                name={selected ? "radio-button-on" : "radio-button-off"}
                size={21}
                color={selected ? colors.main : colors.placeHolder}
              />
            </Pressable>
          );
        })}
      </View>

      <Button
        label="None of these, add it"
        icon="add-circle-outline"
        alt
        fun={reject}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: fontSize.sm },
  list: { gap: spacing.sm },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  info: { flex: 1, gap: 2 },
  name: { fontSize: fontSize.md, fontWeight: "600" },
  volume: { fontSize: fontSize.xs },
  score: { fontSize: fontSize.sm, fontWeight: "600" },
  pressed: { opacity: 0.7 },
});
