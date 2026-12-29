import staticIndexData from "../../../assets/models/index_mangas.json";
import { IndexData } from "@/types";
import {
  getLocalVersion,
  updateLocalIndex,
  getCachedIndex,
} from "./indexStorage";
import {
  getLocalVolumes,
  pruneLocalVolumes,
  saveLocalVolume,
  withLocalVolumes,
} from "./localVolumes";
import { clearCacheByPrefix } from "@/services/cacheService";
import { DETECTION_CACHE_PREFIX } from "@/services/mangaClassifier/classifyCore";
import { SERVER_URL } from "@/utils/utils";

let memoryIndex: IndexData | null = null;

export async function syncIndexWithServer(): Promise<void> {
  try {
    const res = await fetch(`${SERVER_URL}/index/version`);
    if (!res.ok) return;

    const { version: serverVersion } = await res.json();
    if (typeof serverVersion !== "number") return;

    const localVersion = await getLocalVersion();

    if (serverVersion > localVersion) {
      const newIndex = await updateLocalIndex(
        serverVersion,
        `${SERVER_URL}/index/download`,
      );

      if (newIndex) {
        await pruneLocalVolumes(newIndex);
        memoryIndex = withLocalVolumes(newIndex, await getLocalVolumes());
        await clearCacheByPrefix(DETECTION_CACHE_PREFIX);
      }
    }
  } catch (e) {
    //silent error
  }
}

export async function getActiveIndex(): Promise<IndexData> {
  if (memoryIndex) {
    return memoryIndex;
  }

  const localVolumes = await getLocalVolumes();
  const cachedIndex = await getCachedIndex();
  if (cachedIndex) {
    memoryIndex = withLocalVolumes(cachedIndex, localVolumes);
    return memoryIndex;
  }

  return withLocalVolumes(staticIndexData as IndexData, localVolumes);
}

/** Rend un tome reconnaissable sur cet appareil sans attendre le serveur. */
export async function addLocalVolume(
  universe: string,
  tome: number,
  embedding: number[],
): Promise<void> {
  await saveLocalVolume(universe, tome, embedding);
  memoryIndex = null;
  // Les anciens résultats ne tiennent pas compte de ce tome
  await clearCacheByPrefix(DETECTION_CACHE_PREFIX);
}
