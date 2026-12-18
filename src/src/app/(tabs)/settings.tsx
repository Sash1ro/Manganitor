import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import Card from "@/components/card";
import ScreenScrollView from "@/components/screenscrollView";
import SectionHeader from "@/components/sectionHeader";
import { colors } from "@/theme/colors";
import { fontSize, radius, spacing } from "@/theme/tokens";

type ThemePreference = "system" | "light" | "dark";

const THEME_STORAGE_KEY = "themePreference";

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
  const [preference, setPreference] = useState<ThemePreference>("system");

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((storedValue) => {
        if (
          active &&
          (storedValue === "system" ||
            storedValue === "light" ||
            storedValue === "dark")
        ) {
          setPreference(storedValue);
        }
      })
      .catch(() => {
        // Keep the default preference if storage is unavailable.
      });

    return () => {
      active = false;
    };
  }, []);

  const selectPreference = async (value: ThemePreference) => {
    setPreference(value);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, value);
    } catch {
      // The selected option remains visible for this session.
    }
  };

  return (
    <ScreenScrollView backgroundColor={colors.bg2}>
      <View style={styles.intro}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.description}>
          Customize the appearance of Manganitor
        </Text>
      </View>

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

const styles = StyleSheet.create({
  intro: { width: "100%", maxWidth: 560, gap: spacing.xs },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.onBg,
  },
  description: {
    fontSize: fontSize.md,
    lineHeight: 22,
    color: colors.altText,
  },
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
