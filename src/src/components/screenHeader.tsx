import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import IconButton from "@/components/iconButton";
import { useThemeColors } from "@/hooks/useThemeColors";
import { fontSize, spacing } from "@/theme/tokens";

/** En-tête avec retour, pour les écrans ouverts par-dessus les onglets. */
export default function ScreenHeader({ title }: { title: string }) {
  const colors = useThemeColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: insets.top + spacing.md,
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <IconButton
        icon="arrow-back"
        fun={() => (router.canGoBack() ? router.back() : router.replace("/"))}
      />
      <Text style={[styles.title, { color: colors.onBg }]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
  },
  title: { fontSize: fontSize.lg, fontWeight: "600" },
});
