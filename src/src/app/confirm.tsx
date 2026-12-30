import { StyleSheet, Text, View } from "react-native";
import { Redirect } from "expo-router";
import Button from "@/components/button";
import CandidateOption from "@/components/candidateOption";
import Card from "@/components/card";
import CoverImage from "@/components/coverImage";
import ScreenHeader from "@/components/screenHeader";
import ScreenScrollView from "@/components/screenscrollView";
import { useDetectionConfirmation } from "@/hooks/useDetectionConfirmation";
import { useThemeColors } from "@/hooks/useThemeColors";
import { useVolumeCover } from "@/hooks/useVolumeCover";
import { fontSize, spacing } from "@/theme/tokens";
import { DetectionResult } from "@/types";

export default function ConfirmScreen() {
  const colors = useThemeColors();
  const { detection, others, rejected, choose, contribute, reject } =
    useDetectionConfirmation();

  if (!detection) return <Redirect href="/" />;

  return (
    <View style={styles.root}>
      <ScreenHeader title="Check the result" />
      <ScreenScrollView>
        <Card>
          {rejected ? (
            <>
              <Text style={[styles.title, { color: colors.onBg }]}>
                Is it one of these?
              </Text>
              <View style={styles.list}>
                {others.map((candidate) => (
                  <CandidateOption
                    key={`${candidate.universe}-${candidate.tome}`}
                    candidate={candidate}
                    onSelect={choose}
                  />
                ))}
              </View>
              <Button
                label="None of these, add it"
                icon="add-circle-outline"
                alt
                fun={contribute}
              />
            </>
          ) : (
            <>
              <Question detection={detection} />
              <View style={styles.list}>
                <Button
                  label="Yes, that's it"
                  icon="checkmark"
                  fun={() => choose(detection)}
                />
                <Button label="No" icon="close" alt fun={reject} />
              </View>
            </>
          )}
        </Card>
      </ScreenScrollView>
    </View>
  );
}

function Question({ detection }: { detection: DetectionResult }) {
  const colors = useThemeColors();
  const { universe, tome, similarity, sourceUri } = detection;
  const cover = useVolumeCover(universe, tome);

  return (
    <>
      <View style={styles.heading}>
        <Text style={[styles.title, { color: colors.onBg }]}>
          Is this {universe}, volume {tome}?
        </Text>
        <Text style={[styles.hint, { color: colors.altText }]}>
          The AI is not sure: {(similarity * 100).toFixed(1)}% match.
        </Text>
      </View>
      <View style={styles.covers}>
        {[
          { label: "Your photo", uri: sourceUri },
          { label: "AI result", uri: cover },
        ].map(({ label, uri }) => (
          <View key={label} style={styles.cover}>
            <CoverImage uri={uri} width={124} height={180} />
            <Text style={[styles.hint, { color: colors.altText }]}>
              {label}
            </Text>
          </View>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  heading: { gap: spacing.sm },
  title: { fontSize: fontSize.lg, fontWeight: "700", textAlign: "center" },
  hint: { fontSize: fontSize.sm, textAlign: "center" },
  covers: { flexDirection: "row", justifyContent: "center", gap: spacing.lg },
  cover: { alignItems: "center", gap: spacing.sm },
  list: { gap: spacing.md },
});
