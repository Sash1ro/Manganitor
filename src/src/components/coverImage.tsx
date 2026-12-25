import { useState } from "react";
import {
  Modal,
  Pressable,
  StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import IconButton from "@/components/iconButton";
import { useThemeColors } from "@/hooks/useThemeColors";
import { spacing } from "@/theme/tokens";

type Props = {
  uri?: string | null;
  width?: number;
  height?: number;
  borderRadius?: number;
  iconSize?: number;
  style?: StyleProp<ViewStyle>;
  zoomable?: boolean;
};

export default function CoverImage({
  uri,
  width = 56,
  height = 56,
  borderRadius = 12,
  iconSize = 28,
  style,
  zoomable = true,
}: Props) {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [visible, setVisible] = useState(false);
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const size = { width, height, borderRadius };

  if (!uri) {
    return (
      <View style={[styles.base, styles.placeholder, size, style]}>
        <Ionicons
          name="book-outline"
          size={iconSize}
          color={colors.placeHolder}
        />
      </View>
    );
  }

  const canZoom = zoomable && Boolean(uri);
  const closeModal = () => setVisible(false);

  return (
    <>
      <Pressable
        disabled={!canZoom}
        onPress={() => setVisible(true)}
        accessibilityRole={canZoom ? "button" : undefined}
        accessibilityLabel="Voir l'image en grand"
        style={({ pressed }) => [
          styles.base,
          size,
          pressed && canZoom && styles.pressed,
          style,
        ]}
      >
        <Image
          source={{ uri }}
          style={styles.thumbnail}
          contentFit="cover"
          transition={200}
        />
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeModal}
      >
        <View style={styles.modalRoot}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeModal}
            accessibilityRole="button"
            accessibilityLabel="Fermer l'aperçu"
          />

          <View
            pointerEvents="box-none"
            style={[
              styles.modalImageWrapper,
              {
                width: screenWidth * 0.92,
                height: screenHeight * 0.78,
              },
            ]}
          >
            <Image
              source={{ uri }}
              style={styles.fullImage}
              contentFit="contain"
              transition={150}
            />
          </View>

          <IconButton
            icon="close"
            size={22}
            color={colors.onMain}
            fun={closeModal}
            style={[styles.close, { top: insets.top + spacing.md }]}
          />
        </View>
      </Modal>
    </>
  );
}

function createStyles(colors: ReturnType<typeof useThemeColors>) {
  return StyleSheet.create({
  base: {
    backgroundColor: colors.border,
    overflow: "hidden",
  },
  thumbnail: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.subtle,
  },
  pressed: {
    opacity: 0.8,
  },
  modalRoot: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.82)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalImageWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  fullImage: {
    width: "100%",
    height: "100%",
  },
  close: {
    position: "absolute",
    right: spacing.md,
  },
  });
}
