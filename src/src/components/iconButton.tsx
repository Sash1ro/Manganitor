import { Pressable, StyleProp, StyleSheet, ViewStyle } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useThemeColors } from "@/hooks/useThemeColors";

type Props = {
  fun?: () => void;
  onPress?: () => void;
  color?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export default function IconButton({
  fun,
  onPress,
  icon,
  color,
  size = 24,
  style,
}: Props) {
  const colors = useThemeColors();
  return (
    <Pressable
      onPress={fun ?? onPress}
      hitSlop={15}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, style]}
    >
      {icon && <Ionicons name={icon} size={size} color={color ?? colors.placeHolder} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.6,
  },
});
