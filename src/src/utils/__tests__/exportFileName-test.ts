import { exportFileName } from "../exportFileName";

describe("exportFileName", () => {
  it.each([
    ["One Piece", "5", "data:image/jpeg;base64,AAAA", "one-piece-tome-5.jpg"],
    ["Pokémon: L'été!", "1", "file:///a.jpeg", "pokemon-l-ete-tome-1.jpg"],
    ["Bleach", "2", "https://x.fr/covers/id/a.b.png", "bleach-tome-2.png"],
    ["Bleach", "2", "blob:http://localhost/123", "bleach-tome-2.jpg"],
  ])("%s tome %s", (title, volume, uri, expected) => {
    expect(exportFileName(title, volume, uri)).toBe(expected);
  });

  it("ne laisse passer aucun séparateur de dossier", () => {
    expect(exportFileName("../../Fate/Zero", "1", "a.jpg")).toBe(
      "fate-zero-tome-1.jpg",
    );
  });
});
