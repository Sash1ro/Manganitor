import { Appearance } from "react-native";

export const lightColors = {
  main: "#3d5aff",
  second: "#695cfa",
  background: "#ffffff",
  bg2: "#f3f4f6",
  border: "#e5e7eb",
  onMain: "#ffffff",
  onBg: "#111827",
  altText: "#4b5563",
  placeHolder: "#9ca3af",
  error: "#ef4444",
  success: "rgb(61, 213, 135)",
  subtle: "rgba(0, 0, 0, 0.05)",
  scrim: "rgba(0, 0, 0, 0.55)",
};

export const darkColors = {
  main: "#5c7cfa",
  second: "#695cfa",
  background: "#0f172a",
  bg2: "#1e293b",
  border: "#334155",
  onMain: "#ffffff",
  onBg: "#f8fafc",
  altText: "#94a3b8",
  placeHolder: "#64748b",
  error: "#ef4444",
  success: "rgb(61, 213, 135)",
  subtle: "rgba(255, 255, 255, 0.06)",
  scrim: "rgba(0, 0, 0, 0.55)",
};

export const colors =
  Appearance.getColorScheme() === "dark" ? darkColors : lightColors;

