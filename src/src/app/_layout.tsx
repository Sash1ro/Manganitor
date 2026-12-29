// app/_layout.tsx
import { Stack } from "expo-router";
import GlobalLoader from "@/components/globalLoader";
import GlobalMessage from "@/components/globalMessage";
import { useAppInit } from "@/hooks/useAppInit";
import { Appearance } from "react-native";
import { useEffect } from "react";
import { useThemeStore } from "@/stores/useThemeStore";

export default function RootLayout() {
  const { isReady } = useAppInit();
  const isThemeReady = useThemeStore((state) => state.isReady);
  const initializeTheme = useThemeStore((state) => state.initialize);
  const setSystemColorScheme = useThemeStore(
    (state) => state.setSystemColorScheme,
  );

  useEffect(() => {
    initializeTheme();
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemColorScheme(colorScheme);
    });
    return () => subscription.remove();
  }, [initializeTheme, setSystemColorScheme]);

  if (!isReady || !isThemeReady) return <GlobalLoader />;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen
          name="camera"
          options={{ title: "Camera", headerShown: false }}
        />
        <Stack.Screen name="confirm" options={{ title: "Check the result" }} />
      </Stack>
      <GlobalLoader />
      <GlobalMessage />
    </>
  );
}
