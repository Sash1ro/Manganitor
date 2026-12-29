import { Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import CoverImage from "@/components/coverImage";
import { useThemeColors } from "@/hooks/useThemeColors";
import { useVolumeCover } from "@/hooks/useVolumeCover";
import { useLoadingStore } from "@/stores/useLoadingStore";
import { fontSize, radius, spacing } from "@/theme/tokens";
import { Candidate } from "@/types";

type Props = {
  candidate: Candidate;
  onSelect: (candidate: Candidate) => void;
};

export default function CandidateOption({ candidate, onSelect }: Props) {
  const colors = useThemeColors();
  const isLoading = useLoadingStore((s) => s.isLoading);
  const { universe, tome, similarity } = candidate;
  const cover = useVolumeCover(universe, tome);

  return (
    <Pressable
      disabled={isLoading}
      onPress={() => onSelect(candidate)}
      accessibilityRole="button"
      accessibilityLabel={`${universe} volume ${tome}`}
      style={({ pressed }) => [
        styles.item,
        { borderColor: colors.border },
        pressed && styles.pressed,
      ]}
    >
      <CoverImage uri={cover} width={56} height={80} zoomable={false} />
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.onBg }]} numberOfLines={1}>
          {universe}
        </Text>
        <Text style={[styles.detail, { color: colors.altText }]}>
          Volume {tome}
        </Text>
        <Text style={[styles.detail, { color: colors.altText }]}>
          {(similarity * 100).toFixed(1)}% match
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.placeHolder} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
  detail: { fontSize: fontSize.xs },
  pressed: { opacity: 0.7 },
});
