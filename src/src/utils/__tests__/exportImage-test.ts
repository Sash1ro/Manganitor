import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { exportImage } from "../exportImage";

jest.mock("expo-file-system/legacy", () => ({
  cacheDirectory: "file:///cache/",
  EncodingType: { Base64: "base64" },
  writeAsStringAsync: jest.fn(),
  downloadAsync: jest.fn(),
  copyAsync: jest.fn(),
}));
jest.mock("expo-sharing", () => ({
  isAvailableAsync: jest.fn(),
  shareAsync: jest.fn(),
}));

const TARGET = "file:///cache/a.jpg";

describe("exportImage (mobile)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(Sharing.isAvailableAsync).mockResolvedValue(true);
  });

  it("écrit une image base64 sans son préfixe, puis la partage", async () => {
    await exportImage("data:image/jpeg;base64,QUJD", "a.jpg");
    expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith(TARGET, "QUJD", {
      encoding: "base64",
    });
    expect(Sharing.shareAsync).toHaveBeenCalledWith(TARGET, {
      mimeType: "image/jpeg",
    });
  });

  it("copie une photo locale", async () => {
    await exportImage("file:///photo.jpg", "a.jpg");
    expect(FileSystem.copyAsync).toHaveBeenCalledWith({
      from: "file:///photo.jpg",
      to: TARGET,
    });
    expect(Sharing.shareAsync).toHaveBeenCalled();
  });

  it("ne partage rien si la couverture n'a pas pu être téléchargée", async () => {
    jest
      .mocked(FileSystem.downloadAsync)
      .mockResolvedValue({ status: 404 } as FileSystem.FileSystemDownloadResult);
    await expect(exportImage("https://x.fr/a.jpg", "a.jpg")).rejects.toThrow();
    expect(Sharing.shareAsync).not.toHaveBeenCalled();
  });

  it("échoue proprement si le partage est indisponible", async () => {
    jest.mocked(Sharing.isAvailableAsync).mockResolvedValue(false);
    await expect(exportImage("file:///p.jpg", "a.jpg")).rejects.toThrow();
  });
});
