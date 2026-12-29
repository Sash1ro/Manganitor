import { Tabs, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ColorValue, StyleSheet, View } from "react-native";
import { useThemeColors } from "@/hooks/useThemeColors";
import Button from "@/components/button";
import { deleteToken } from "@/services/userTokenService";
import { useAuthStore } from "@/stores/useAuthStore";
import { useHistoryStore } from "@/stores/useHistoryStore";

type IconName = keyof typeof Ionicons.glyphMap;

const tabIcon =
  (active: IconName, inactive: IconName) =>
    ({ color, focused }: { color: ColorValue; focused: boolean }) => (
      <Ionicons name={focused ? active : inactive} color={color} size={24} />
    );

const TABS = [
  { name: "index", title: "Home", icon: tabIcon("home-sharp", "home-outline") },
  {
    name: "contribute",
    title: "Contribute",
    icon: tabIcon("cloud-upload", "cloud-upload-outline"),
  },
  {
    name: "history",
    title: "History",
    icon: tabIcon("archive", "archive-outline"),
  },
  {
    name: "settings",
    title: "Settings",
    icon: tabIcon("cog", "cog-outline"),
  },
  {
    name: "about",
    title: "About",
    icon: tabIcon("information-circle", "information-circle-outline"),
  },
];

export default function TabLayout() {
  const colors = useThemeColors();
  const router = useRouter();
  const setIsLoggedIn = useAuthStore((state) => state.setIsLoggedIn);

  const logout = async () => {
    await deleteToken();
    useHistoryStore.getState().reset();
    setIsLoggedIn(false);
  };

  const flatBar = {
    backgroundColor: colors.background,
    elevation: 0,
    shadowOpacity: 0,
  } as const;

  return (
    <Tabs
      backBehavior="history"
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: colors.main,
        tabBarInactiveTintColor: colors.placeHolder,
        tabBarStyle: {
          ...flatBar,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        headerStyle: {
          ...flatBar,
          borderBottomColor: colors.border,
          borderBottomWidth: 1,
        },
        headerTintColor: colors.onBg,
        headerRight: () => (
          <View style={styles.headerActions}>
            {route.name === "index" && (
              <Button
                label="Catalog"
                fun={() => router.push("/catalog")}
                small
                icon="library-outline"
              />
            )}
            <Button
              label="Logout"
              fun={logout}
              small
              alt
              icon="log-out-outline"
            />
          </View>
        ),
      })}
    >
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{ title, headerTitle: title, tabBarIcon: icon }}
        />
      ))}


      <Tabs.Screen name="details" options={{ href: null, title: "Details" }} />
      <Tabs.Screen name="altDetail" options={{ href: null, title: "Details" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerActions: { flexDirection: "row", gap: 8, marginRight: 15 },
});
