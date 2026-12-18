import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemeColors } from "@/theme/useThemeColors";

type Props = {
  children: React.ReactNode;
  withKeyboardAvoiding?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  minTopPadding?: number;
  minBottomPadding?: number;
  backgroundColor?: string;
};

export default function ScreenScrollView({
  children,
  withKeyboardAvoiding = false,
  contentContainerStyle,
  minTopPadding = 24,
  minBottomPadding = 24,
  backgroundColor,
}: Props) {
  const colors = useThemeColors();
  const screenBackground = backgroundColor ?? colors.bg2;
  const scroll = (
    <ScrollView
      style={[styles.flexFill, { backgroundColor: screenBackground }]}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingTop: minTopPadding,
          paddingBottom: minBottomPadding,
          backgroundColor: screenBackground,
        },
        contentContainerStyle,
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );

  const content = withKeyboardAvoiding ? (
    <KeyboardAvoidingView
      style={[styles.flexFill, { backgroundColor: screenBackground }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {scroll}
    </KeyboardAvoidingView>
  ) : (
    scroll
  );

  return (
    <SafeAreaView
      style={[styles.flexFill, { backgroundColor: screenBackground }]}
      edges={["top", "bottom"]}
    >
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flexFill: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    flexBasis: "auto",
    alignItems: "center",
    gap: 20,
    paddingHorizontal: 16,
  },
});
