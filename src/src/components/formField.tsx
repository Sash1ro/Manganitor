import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { useThemeColors } from "@/hooks/useThemeColors";

type Props = TextInputProps & {
  label?: string;
};

export default function FormField({ label, style, ...inputProps }: Props) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  return (
    <View style={styles.group}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={colors.placeHolder}
        style={[styles.input, style]}
        {...inputProps}
      />
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useThemeColors>) {
  return StyleSheet.create({
  group: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.onBg,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.onBg,
    backgroundColor: colors.background,
  },
  });
}
