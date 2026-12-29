import { History, TYPE } from "@/types";

const TOP_SERIES_COUNT = 5;

export type SeriesCount = { name: string; count: number };

export type HistoryStats = {
  scans: number;
  contributions: number;
  series: number;
  volumes: number;
  /** Similarité moyenne des scans, entre 0 et 1. null si aucun scan. */
  averageConfidence: number | null;
  topSeries: SeriesCount[];
};

export function computeStats(history: History[]): HistoryStats {
  const scans = history.filter((h) => h.history_type === TYPE.DETECTION);
  const bySeries = new Map<string, SeriesCount>();
  const volumes = new Set<string>();

  for (const scan of scans) {
    const name = scan.universe_name.trim();
    const key = name.toLowerCase();
    const entry = bySeries.get(key) ?? { name, count: 0 };
    entry.count += 1;
    bySeries.set(key, entry);
    volumes.add(`${key}#${scan.universe_volume}`);
  }

  const total = scans.reduce((sum, s) => sum + s.ia_similarity, 0);

  return {
    scans: scans.length,
    contributions: history.length - scans.length,
    series: bySeries.size,
    volumes: volumes.size,
    averageConfidence: scans.length > 0 ? total / scans.length : null,
    topSeries: [...bySeries.values()]
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, TOP_SERIES_COUNT),
  };
}
