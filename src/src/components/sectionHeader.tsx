import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useThemeColors } from "@/hooks/useThemeColors";

type Props = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  iconColor?: string;
};

export default function SectionHeader({
  icon,
  title,
  iconColor,
}: Props) {
  const colors = useThemeColors();
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={24} color={iconColor ?? colors.main} />
      <Text style={[styles.title, { color: colors.onBg }]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
  },
});
