import { getActiveColorScheme, useThemeStore } from "@/stores/useThemeStore";
import { darkColors, lightColors } from "@/theme/colors";

export function useThemeColors() {
  const preference = useThemeStore((state) => state.preference);
  const systemColorScheme = useThemeStore((state) => state.systemColorScheme);

  return getActiveColorScheme(preference, systemColorScheme) === "dark"
    ? darkColors
    : lightColors;
}
