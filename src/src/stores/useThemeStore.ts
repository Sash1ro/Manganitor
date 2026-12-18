import { Appearance } from "react-native";
import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type ThemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "themePreference";

type ThemeState = {
  preference: ThemePreference;
  systemColorScheme: "light" | "dark" | null;
  isReady: boolean;
  initialize: () => Promise<void>;
  setPreference: (preference: ThemePreference) => Promise<void>;
  setSystemColorScheme: (scheme: "light" | "dark" | null) => void;
};

export const useThemeStore = create<ThemeState>((set) => ({
  preference: "system",
  systemColorScheme: Appearance.getColorScheme(),
  isReady: false,
  initialize: async () => {
    let preference: ThemePreference = "system";
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark" || saved === "system") {
        preference = saved;
      }
    } catch {
      // Use the system theme if storage is unavailable.
    }
    set({ preference, systemColorScheme: Appearance.getColorScheme(), isReady: true });
  },
  setPreference: async (preference) => {
    set({ preference });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // Keep the new preference active for this session.
    }
  },
  setSystemColorScheme: (systemColorScheme) => set({ systemColorScheme }),
}));

export function getActiveColorScheme(
  preference: ThemePreference,
  systemColorScheme: "light" | "dark" | null,
): "light" | "dark" {
  return preference === "system" ? systemColorScheme ?? "light" : preference;
}
