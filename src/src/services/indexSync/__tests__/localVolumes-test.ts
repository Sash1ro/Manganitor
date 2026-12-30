import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  findBestMatch,
  parseLabel,
} from "@/services/mangaClassifier/classifyCore";
import {
  getLocalVolumes,
  pruneLocalVolumes,
  saveLocalVolume,
  toLabel,
  withLocalVolumes,
} from "../localVolumes";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

const index = { labels: ["fairy_tail_tome_35"], embeddings: [[1, 0]] };

beforeEach(() => AsyncStorage.clear());

it("builds the same label as the server", () => {
  expect(toLabel("  One Piece ", 5)).toBe("one_piece_tome_5");
});

it("recognizes a volume right after it was added", async () => {
  const photo = [0.6, 0.8];
  await saveLocalVolume("Slime", 31, photo);

  const merged = withLocalVolumes(index, await getLocalVolumes());
  const { bestSim, bestIdx } = findBestMatch(photo, merged, 2);

  expect(parseLabel(merged.labels[bestIdx])).toEqual({
    universe: "Slime",
    tome: "31",
  });
  expect(bestSim).toBeCloseTo(1);
  expect(index.labels).toHaveLength(1);
});

it("forgets only the volumes the server now knows", async () => {
  await saveLocalVolume("Slime", 31, [0.6, 0.8]);
  await saveLocalVolume("Slime", 32, [0.8, 0.6]);

  await pruneLocalVolumes({ labels: ["slime_tome_31"], embeddings: [[0, 1]] });

  expect((await getLocalVolumes()).map((v) => v.label)).toEqual([
    "slime_tome_32",
  ]);
});

it("ignores unreadable storage", async () => {
  await AsyncStorage.setItem("@manga_local_volumes", "{oops");
  expect(await getLocalVolumes()).toEqual([]);
});
