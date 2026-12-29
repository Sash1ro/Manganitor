import indexData from "../../../assets/models/index_mangas.json";
import { buildCatalog, searchCatalog } from "../buildCatalog";

describe("buildCatalog", () => {
  it("regroupe par série, sans doublons, et trie les tomes par numéro", () => {
    expect(
      buildCatalog([
        "one_piece_tome_10",
        "one_piece_tome_2",
        "one_piece_tome_2",
        "bleach_tome_1",
      ]),
    ).toEqual([
      { name: "Bleach", volumes: [1] },
      { name: "One Piece", volumes: [2, 10] },
    ]);
  });

  it("ignore les labels invalides", () => {
    expect(buildCatalog(["bleach", "bleach_tome_x"])).toEqual([]);
  });

  it("retrouve tous les tomes du vrai index", () => {
    const catalog = buildCatalog(indexData.labels);
    const total = catalog.reduce((sum, s) => sum + s.volumes.length, 0);
    expect(total).toBe(new Set(indexData.labels).size);
  });
});

describe("searchCatalog", () => {
  const catalog = buildCatalog(["one_piece_tome_1", "bleach_tome_1"]);

  it("ignore la casse et les espaces autour", () => {
    expect(searchCatalog(catalog, "  PIECE ").map((s) => s.name)).toEqual([
      "One Piece",
    ]);
  });

  it("renvoie tout si la recherche est vide", () => {
    expect(searchCatalog(catalog, " ")).toHaveLength(2);
  });
});
