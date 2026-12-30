import { History } from "@/types";
import { computeStats } from "../computeStats";

function entry(
  name: string,
  volume: number,
  similarity = 0.9,
  type = "detection",
): History {
  return {
    id: `${name}-${volume}-${Math.random()}`,
    universe_name: name,
    universe_volume: volume,
    ia_similarity: similarity,
    ia_confidence: 0.8,
    image_64: "",
    history_type: type,
  };
}

describe("computeStats", () => {
  it("gère un historique vide", () => {
    expect(computeStats([])).toEqual({
      scans: 0,
      contributions: 0,
      series: 0,
      volumes: 0,
      averageConfidence: null,
      topSeries: [],
    });
  });

  it("compte séparément les scans, les séries et les tomes", () => {
    const stats = computeStats([
      entry("Bleach", 1),
      entry("Bleach", 1),
      entry("Bleach", 2),
      entry("Naruto", 1),
    ]);
    expect(stats).toMatchObject({ scans: 4, series: 2, volumes: 3 });
  });

  it("n'inclut pas les contributions dans la confiance ni dans le classement", () => {
    const stats = computeStats([
      entry("Bleach", 1, 0.8),
      entry("Bleach", 2, 0.6),
      entry("Berserk", 1, 0, "contribution"),
    ]);
    expect(stats.averageConfidence).toBeCloseTo(0.7);
    expect(stats.contributions).toBe(1);
    expect(stats.topSeries).toEqual([{ name: "Bleach", count: 2 }]);
  });

  it("regroupe une même série malgré la casse", () => {
    const stats = computeStats([entry("One Piece", 1), entry("one piece ", 2)]);
    expect(stats.topSeries).toEqual([{ name: "One Piece", count: 2 }]);
  });

  it("classe les séries et n'en garde que 5", () => {
    const history = ["A", "B", "C", "D", "E", "F"].map((n) => entry(n, 1));
    const { topSeries } = computeStats([...history, entry("F", 2)]);
    expect(topSeries.map((s) => s.name)).toEqual(["F", "A", "B", "C", "D"]);
  });
});
