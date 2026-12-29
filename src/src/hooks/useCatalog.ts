import { useEffect, useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { getActiveIndex } from "@/services/indexSync/indexManager";
import { useDetectionStore } from "@/stores/useDetectionStore";
import {
  buildCatalog,
  CatalogSeries,
  searchCatalog,
} from "@/utils/buildCatalog";
import { useAsyncAction } from "./useAsyncAction";

export function useCatalog() {
  const router = useRouter();
  const run = useAsyncAction();
  const setDetect = useDetectionStore((s) => s.setCurrentDetection);
  const [catalog, setCatalog] = useState<CatalogSeries[] | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    run(async () => setCatalog(buildCatalog((await getActiveIndex()).labels)), {
      loadingText: "Loading catalog...",
      errorMessage: "Failed to load the catalog.",
    });
  }, [run]);

  const results = useMemo(
    () => searchCatalog(catalog ?? [], query),
    [catalog, query],
  );

  const openVolume = (title: string, volume: number) => {
    // Sinon la page détails afficherait la photo du dernier scan
    setDetect(null);
    router.push({
      pathname: "/details",
      params: { title, volume: String(volume) },
    });
  };

  return {
    isLoaded: catalog !== null,
    results,
    seriesCount: catalog?.length ?? 0,
    volumeCount: (catalog ?? []).reduce((n, s) => n + s.volumes.length, 0),
    query,
    setQuery,
    openVolume,
  };
}
