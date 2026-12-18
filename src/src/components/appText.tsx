import { useThemeColors } from "@/hooks/useThemeColors";
import { Text, TextProps } from "react-native";

type Props = TextProps & {
  label: string;
  color?: string;
  fontSize?: number;
  fontWeight?:
    | "normal"
    | "bold"
    | "100"
    | "200"
    | "300"
    | "400"
    | "500"
    | "600"
    | "700"
    | "800"
    | "900";
};

export default function AppText({
  label,
  fontSize = 15,
  fontWeight = "700",
  color,
}: Props) {
  const colors = useThemeColors();
  return (
    <Text
      style={{
        fontSize: fontSize,
        fontWeight: fontWeight,
        color: color ?? colors.onBg,
      }}
    >
      {label}
    </Text>
  );
}
