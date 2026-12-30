import { useEffect, useState } from "react";
import { useThemeColors } from "@/hooks/useThemeColors";
import { Text, View, StyleSheet } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import ScreenScrollView from "@/components/screenscrollView";
import { useMangaFetching } from "@/hooks/useMangaFetching";
import VolumeBadge from "@/components/volumeBadge";
import BackButton from "@/components/backButton";
import EmptyState from "@/components/emptyState";
import Badge from "@/components/badge";
import Button from "@/components/button";
import { globalStyles } from "@/theme/styles";
import Card from "@/components/card";
import AppText from "@/components/appText";
import CoverImage from "@/components/coverImage";
import IconButton from "@/components/iconButton";
import MatchCandidates from "@/components/matchCandidates";
import { useDetectionStore } from "@/stores/useDetectionStore";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { exportFileName } from "@/utils/exportFileName";
import { exportImage } from "@/utils/exportImage";

type CoverSource = "official" | "detected";

export default function DetailsPage() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const { title, volume, mangaDetails, found } = useMangaFetching();
  const { currentDetection } = useDetectionStore();
  const run = useAsyncAction();
  const [coverSource, setCoverSource] = useState<CoverSource>("detected");

  useEffect(() => {
    if (currentDetection?.imageUri) {
      setCoverSource("detected");
    }
  }, [currentDetection?.imageUri]);

  const confidence = currentDetection?.similarity
    ? (currentDetection.similarity * 100).toFixed(1) + "%"
    : "Unknown";

  const officialUri = mangaDetails?.volumeCoverUrl;
  const detectedUri = currentDetection?.imageUri;

  const canSwitch = !!officialUri && !!detectedUri;

  const coverUri =
    coverSource === "detected"
      ? (detectedUri ?? officialUri)
      : (officialUri ?? detectedUri);

  const toggleCover = () =>
    setCoverSource((prev) => (prev === "official" ? "detected" : "official"));

  const handleExport = () => {
    if (!coverUri || !title || !volume) return;
    run(() => exportImage(coverUri, exportFileName(title, volume, coverUri)), {
      loadingText: "Preparing image...",
      errorMessage: "Error while exporting the image, please try again.",
    });
  };

  return (
    <ScreenScrollView>
      <BackButton />

      {(!title || !volume) && <EmptyState text="No Manga detected yet." />}
      {!found && <EmptyState text="No Manga found." />}

      {mangaDetails && (
        <Card>
          <View style={styles.coverWrapper}>
            <View style={styles.coverBox}>
              <CoverImage uri={coverUri} width={180} height={260} />
              {canSwitch && (
                <IconButton
                  onPress={toggleCover}
                  icon="swap-horizontal-outline"
                  size={18}
                  color={colors.onBg}
                  style={styles.switchBtn}
                />
              )}
            </View>
            <VolumeBadge label={`Volume ${volume}`} size="md" />
          </View>

          <View style={styles.headingBlock}>
            <Text style={styles.title} numberOfLines={3}>
              {mangaDetails.title}
            </Text>
            <View style={styles.authorRow}>
              <Ionicons
                name="person-outline"
                size={16}
                color={colors.altText}
              />
              <Text style={styles.author} numberOfLines={1}>
                {mangaDetails.author ?? "Unknown Author"}
              </Text>
            </View>
            <View style={styles.authorRow}>
              <Text style={styles.author} numberOfLines={1}>
                {"IA Confidence : " + confidence}
              </Text>
            </View>
          </View>

          <View style={styles.badgeRow}>
            <Badge label={mangaDetails.type} />
            <Badge
              label={mangaDetails.status}
              color={colors.second}
              icon="bookmark-outline"
            />
          </View>

          <View style={[globalStyles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.resumeBlock}>
            <AppText label="Synopsis" />
            <Text style={styles.resumeText}>
              {mangaDetails.resume || "No synopsis available."}
            </Text>
          </View>

          {coverUri && (
            <Button
              label="Export image"
              fun={handleExport}
              icon="share-outline"
            />
          )}
        </Card>
      )}

      <MatchCandidates />
    </ScreenScrollView>
  );
}

function createStyles(colors: ReturnType<typeof useThemeColors>) {
  return StyleSheet.create({
    coverWrapper: {
      width: "100%",
      alignItems: "center",
    },
    coverBox: {
      width: 180,
      height: 260,
    },
    switchBtn: {
      position: "absolute",
      top: 8,
      right: 8,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.border,
    },
    headingBlock: {
      alignItems: "center",
      gap: 6,
      marginTop: 8,
    },
    title: {
      color: colors.onBg,
      fontSize: 20,
      fontWeight: "700",
      textAlign: "center",
    },
    authorRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    author: {
      color: colors.altText,
      fontSize: 14,
    },
    badgeRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: 8,
    },
    resumeBlock: {
      width: "100%",
      gap: 8,
    },
    resumeText: {
      color: colors.altText,
      fontSize: 14,
      lineHeight: 21,
    },
  });
}
