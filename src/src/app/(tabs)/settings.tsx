import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import Card from "@/components/card";
import ScreenScrollView from "@/components/screenscrollView";
import SectionHeader from "@/components/sectionHeader";
import { useThemeColors } from "@/theme/useThemeColors";
import { fontSize, radius, spacing } from "@/theme/tokens";
import { useThemeStore, type ThemePreference } from "@/stores/useThemeStore";

const THEME_OPTIONS: {
  value: ThemePreference;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    value: "system",
    title: "Auto",
    description: "Follow system preference",
    icon: "phone-portrait-outline",
  },
  {
    value: "light",
    title: "Light",
    description: "Always use the light theme",
    icon: "sunny-outline",
  },
  {
    value: "dark",
    title: "Dark",
    description: "Always use the dark theme",
    icon: "moon-outline",
  },
];

export default function SettingsScreen() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const preference = useThemeStore((state) => state.preference);
  const selectPreference = useThemeStore((state) => state.setPreference);

  return (
    <ScreenScrollView backgroundColor={colors.bg2}>
      <Card>
        <SectionHeader icon="color-palette-outline" title="Apparence" />
        <Text style={styles.sectionDescription}>
          Choose your app theme
        </Text>

        <View style={styles.options}>
          {THEME_OPTIONS.map((option) => {
            const selected = preference === option.value;

            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => selectPreference(option.value)}
                style={({ pressed }) => [
                  styles.option,
                  selected && styles.selectedOption,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.optionIcon}>
                  <Ionicons
                    name={option.icon}
                    size={21}
                    color={selected ? colors.main : colors.altText}
                  />
                </View>
                <View style={styles.optionCopy}>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionDescription}>
                    {option.description}
                  </Text>
                </View>
                <Ionicons
                  name={selected ? "radio-button-on" : "radio-button-off"}
                  size={21}
                  color={selected ? colors.main : colors.placeHolder}
                />
              </Pressable>
            );
          })}
        </View>
      </Card>
    </ScreenScrollView>
  );
}

function createStyles(colors: ReturnType<typeof useThemeColors>) {
  return StyleSheet.create({
  sectionDescription: {
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.altText,
    marginBottom: spacing.md,
  },
  options: { gap: spacing.sm },
  option: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  selectedOption: {
    borderColor: colors.main,
    backgroundColor: colors.subtle,
  },
  optionIcon: { width: 28, alignItems: "center" },
  optionCopy: { flex: 1, gap: 3 },
  optionTitle: { fontSize: 15, fontWeight: "700", color: colors.onBg },
  optionDescription: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.altText,
  },
  pressed: { opacity: 0.75 },
  });
}
