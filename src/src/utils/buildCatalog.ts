import { parseLabel } from "@/services/mangaClassifier/classifyCore";

export type CatalogSeries = {
  name: string;
  volumes: number[];
};

/** Regroupe les labels de l'index par série, sans doublons et triés. */
export function buildCatalog(labels: string[]): CatalogSeries[] {
  const series = new Map<string, Set<number>>();

  for (const label of labels) {
    const { universe, tome } = parseLabel(label);
    const volume = Number(tome);
    if (universe === "Unknown" || Number.isNaN(volume)) continue;

    const volumes = series.get(universe) ?? new Set<number>();
    volumes.add(volume);
    series.set(universe, volumes);
  }

  return [...series]
    .map(([name, volumes]) => ({
      name,
      volumes: [...volumes].sort((a, b) => a - b),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function searchCatalog(
  catalog: CatalogSeries[],
  query: string,
): CatalogSeries[] {
  const q = query.trim().toLowerCase();
  return q ? catalog.filter((s) => s.name.toLowerCase().includes(q)) : catalog;
}
