import React, { ReactNode } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/theme/colors";

type Props = {
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  action?: ReactNode;
  children?: ReactNode;
};

export default function CardHeader({ title, icon, action, children }: Props) {
  return (
    <View style={styles.header}>
      <View style={styles.row}>
        <View style={styles.titleGroup}>
          {icon && <Ionicons name={icon} size={20} color={colors.main} />}
          <Text style={styles.title}>{title}</Text>
        </View>
        {action}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 12,
    paddingBottom: 16,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.onBg,
  },
});
