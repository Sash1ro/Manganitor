import { useEffect, useState } from "react";
import { getCompleteVolumeData } from "@/services/mangaFetcher";

export function useVolumeCover(universe: string, tome: string): string | null {
  const [cover, setCover] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setCover(null);
    getCompleteVolumeData(universe, Number(tome))
      .then((data) => {
        if (!cancelled) setCover(data?.volumeCoverUrl ?? null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [universe, tome]);

  return cover;
}
