import { useEffect, useState } from "react";
import { getCompleteVolumeData } from "@/services/mangaFetcher";

/** Couverture officielle d'un tome, ou null si elle n'est pas disponible. */
export function useVolumeCover(universe: string, tome: string): string | null {
  const [cover, setCover] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setCover(null);
    getCompleteVolumeData(universe, Number(tome))
      .then((data) => {
        if (!cancelled) setCover(data?.volumeCoverUrl ?? null);
      })
      // La couverture aide à choisir, mais on peut répondre sans elle
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [universe, tome]);

  return cover;
}
