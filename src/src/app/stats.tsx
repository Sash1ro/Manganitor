import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Card from "@/components/card";
import EmptyState from "@/components/emptyState";
import ScreenHeader from "@/components/screenHeader";
import ScreenScrollView from "@/components/screenscrollView";
import SectionHeader from "@/components/sectionHeader";
import StatTile from "@/components/statTile";
import TopSeries from "@/components/topSeries";
import { useHistoryFetching } from "@/hooks/useHistoryFetching";
import { useThemeColors } from "@/hooks/useThemeColors";
import { spacing } from "@/theme/tokens";
import { computeStats } from "@/utils/computeStats";

export default function StatsScreen() {
  const colors = useThemeColors();
  const { history } = useHistoryFetching();
  const stats = useMemo(() => computeStats(history), [history]);

  const confidence =
    stats.averageConfidence === null
      ? "–"
      : `${(stats.averageConfidence * 100).toFixed(1)}%`;

  return (
    <View style={[styles.root, { backgroundColor: colors.bg2 }]}>
      <ScreenHeader title="Statistics" />
      {history.length === 0 ? (
        <EmptyState
          icon="stats-chart-outline"
          text="Scan a manga to see your statistics."
        />
      ) : (
        <ScreenScrollView>
          <Card>
            <SectionHeader icon="stats-chart-outline" title="Overview" />
            <View style={styles.tiles}>
              <StatTile label="Scans" value={String(stats.scans)} />
              <StatTile label="Average confidence" value={confidence} />
              <StatTile label="Series scanned" value={String(stats.series)} />
              <StatTile label="Volumes scanned" value={String(stats.volumes)} />
              <StatTile
                label="Contributions"
                value={String(stats.contributions)}
              />
            </View>
          </Card>

          {stats.topSeries.length > 0 && (
            <Card>
              <SectionHeader icon="trophy-outline" title="Most scanned series" />
              <TopSeries series={stats.topSeries} />
            </Card>
          )}
        </ScreenScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
});
