import AsyncStorage from "@react-native-async-storage/async-storage";
import { IndexData } from "@/types";

const STORAGE_KEY = "@manga_local_volumes";

export type LocalVolume = { label: string; embedding: number[] };

export const toLabel = (universe: string, tome: number): string =>
  `${universe.toLowerCase().trim().replaceAll(" ", "_")}_tome_${tome}`;

export async function getLocalVolumes(): Promise<LocalVolume[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveLocalVolume(
  universe: string,
  tome: number,
  embedding: number[],
): Promise<void> {
  const volume = {
    label: toLabel(universe, tome),
    embedding: embedding.map((v) => Math.round(v * 1e5) / 1e5),
  };
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([...(await getLocalVolumes()), volume]),
  );
}

export async function pruneLocalVolumes(serverIndex: IndexData): Promise<void> {
  const known = new Set(serverIndex.labels);
  const remaining = (await getLocalVolumes()).filter(
    (v) => !known.has(v.label),
  );
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
}

export function withLocalVolumes(
  index: IndexData,
  volumes: LocalVolume[],
): IndexData {
  if (volumes.length === 0) return index;
  return {
    labels: [...index.labels, ...volumes.map((v) => v.label)],
    embeddings: [...index.embeddings, ...volumes.map((v) => v.embedding)],
  };
}
