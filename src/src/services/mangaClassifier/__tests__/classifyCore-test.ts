import {
  decodeYoloBestBox,
  findBestMatch,
  findTopMatches,
  generateDetectionCacheKey,
  l2Normalize,
  letterboxForYolo,
  parseLabel,
  resizeAndNormalize,
} from "../classifyCore";

type YoloBox = { xc: number; yc: number; w: number; h: number; conf: number };

/** Construit une sortie YOLO à une classe : [xc..., yc..., w..., h..., conf...] */
function yoloOutput(boxes: YoloBox[]): Float32Array {
  return new Float32Array([
    ...boxes.map((b) => b.xc),
    ...boxes.map((b) => b.yc),
    ...boxes.map((b) => b.w),
    ...boxes.map((b) => b.h),
    ...boxes.map((b) => b.conf),
  ]);
}

function decode(boxes: YoloBox[], minConfidence = 0.2, w = 640, h = 640) {
  return decodeYoloBestBox(
    yoloOutput(boxes),
    boxes.length,
    5,
    minConfidence,
    w,
    h,
  );
}

function solidImage(w: number, h: number, rgba: number[]): Uint8Array {
  return Uint8Array.from({ length: w * h * 4 }, (_, i) => rgba[i % 4]);
}

describe("parseLabel", () => {
  it("sépare la série et le tome", () => {
    expect(parseLabel("one_piece_tome_12")).toEqual({
      universe: "One Piece",
      tome: "12",
    });
  });

  it("ignore ce qui suit le numéro de tome", () => {
    expect(parseLabel("bleach_tome_3_v2").tome).toBe("3");
  });

  it("renvoie des valeurs par défaut si le label est invalide", () => {
    expect(parseLabel("bleach")).toEqual({ universe: "Unknown", tome: "?" });
  });
});

describe("l2Normalize", () => {
  it("ramène le vecteur à une norme de 1", () => {
    const [x, y] = l2Normalize([3, 4]);
    expect(x).toBeCloseTo(0.6);
    expect(y).toBeCloseTo(0.8);
  });

  it("ne divise pas par zéro sur un vecteur nul", () => {
    expect(l2Normalize([0, 0])).toEqual([0, 0]);
  });
});

describe("findBestMatch", () => {
  it("trouve le vecteur le plus proche", () => {
    const index = {
      labels: ["bleach_tome_1", "naruto_tome_1"],
      embeddings: [
        [1, 0],
        [0, 1],
      ],
    };
    expect(findBestMatch([0, 1], index, 2)).toEqual({ bestSim: 1, bestIdx: 1 });
  });

  it("renvoie -1 si l'index est vide", () => {
    expect(findBestMatch([1, 0], { labels: [], embeddings: [] }, 2)).toEqual({
      bestSim: -1,
      bestIdx: -1,
    });
  });

  it("refuse un résultat ambigu entre deux séries", () => {
    const index = {
      labels: ["bleach_tome_1", "naruto_tome_1"],
      embeddings: [
        [0.7, 0],
        [0.68, 0],
      ],
    };
    expect(findBestMatch([1, 0], index, 2).bestIdx).toBe(-1);
  });

  it("accepte deux tomes proches s'ils sont de la même série", () => {
    const index = {
      labels: ["bleach_tome_1", "bleach_tome_2"],
      embeddings: [
        [0.68, 0],
        [0.7, 0],
      ],
    };
    expect(findBestMatch([1, 0], index, 2).bestIdx).toBe(1);
  });

  it("ignore l'ambiguïté quand la similarité est très forte", () => {
    const index = {
      labels: ["bleach_tome_1", "naruto_tome_1"],
      embeddings: [
        [0.9, 0],
        [0.89, 0],
      ],
    };
    expect(findBestMatch([1, 0], index, 2).bestIdx).toBe(0);
  });
});

describe("findTopMatches", () => {
  const index = {
    labels: [
      "bleach_tome_1",
      "naruto_tome_2",
      "naruto_tome_2",
      "one_piece_tome_3",
      "berserk_tome_4",
      "akira_tome_5",
    ],
    embeddings: [
      [0.5, 0],
      [0.6, 0],
      [0.9, 0],
      [0.7, 0],
      [0.2, 0],
      [-0.4, 0],
    ],
  };

  it("classe les 3 meilleurs tomes, sans doublon", () => {
    expect(findTopMatches([1, 0], index)).toEqual([
      { universe: "Naruto", tome: "2", similarity: 0.9 },
      { universe: "One Piece", tome: "3", similarity: 0.7 },
      { universe: "Bleach", tome: "1", similarity: 0.5 },
    ]);
  });

  it("place le résultat de findBestMatch en premier", () => {
    const { bestIdx } = findBestMatch([1, 0], index, 2);
    const [first] = findTopMatches([1, 0], index);
    expect(parseLabel(index.labels[bestIdx])).toEqual({
      universe: first.universe,
      tome: first.tome,
    });
  });

  it("écarte les similarités négatives et gère un index vide", () => {
    expect(findTopMatches([1, 0], index, 10)).toHaveLength(4);
    expect(findTopMatches([1, 0], { labels: [], embeddings: [] })).toEqual([]);
  });
});

describe("decodeYoloBestBox", () => {
  const cover = { xc: 320, yc: 320, w: 200, h: 300, conf: 0.8 };

  it("garde la boîte la plus fiable", () => {
    const { bestBox, bestBoxConf } = decode([
      { ...cover, xc: 200, conf: 0.5 },
      cover,
    ]);
    expect(bestBoxConf).toBeCloseTo(0.8);
    expect(bestBox).toEqual({ x1: 220, y1: 170, x2: 420, y2: 470 });
  });

  it.each([
    ["sous le seuil de confiance", { ...cover, conf: 0.1 }],
    ["trop petite", { ...cover, w: 40, h: 60 }],
    ["trop étroite", { ...cover, w: 100, h: 600 }],
    ["trop large", { ...cover, w: 600, h: 100 }],
  ])("rejette une boîte %s", (_, box) => {
    expect(decode([box]).bestBox).toBeNull();
  });

  it("limite la boîte aux bords de l'image", () => {
    const { bestBox } = decode([{ ...cover, xc: 50, yc: 100 }]);
    expect(bestBox).toEqual({ x1: 0, y1: 0, x2: 150, y2: 250 });
  });

  it("reconvertit les coordonnées vers l'image d'origine", () => {
    // Image 1280x640 dans 640x640 : échelle 0.5, marge verticale de 160
    const { bestBox } = decodeYoloBestBox(
      yoloOutput([{ ...cover, h: 200 }]),
      1,
      5,
      0.2,
      1280,
      640,
      640,
      { scale: 0.5, padX: 0, padY: 160 },
    );
    expect(bestBox).toEqual({ x1: 440, y1: 120, x2: 840, y2: 520 });
  });
});

describe("letterboxForYolo", () => {
  it("garde les proportions et remplit les marges en gris", () => {
    const { tensor, scale, padX, padY } = letterboxForYolo(
      solidImage(4, 2, [255, 0, 0, 255]),
      4,
      2,
      8,
    );
    expect({ scale, padX, padY }).toEqual({ scale: 2, padX: 0, padY: 2 });
    expect(tensor).toHaveLength(3 * 8 * 8);

    const center = 4 * 8 + 4;
    expect(tensor[0]).toBeCloseTo(114 / 255);
    expect(tensor[center]).toBeCloseTo(1);
    expect(tensor[64 + center]).toBeCloseTo(0);
  });
});

describe("resizeAndNormalize", () => {
  it("range les couleurs par canal, entre 0 et 1", () => {
    const out = resizeAndNormalize(
      solidImage(2, 2, [255, 0, 51, 255]),
      2,
      2,
      1,
      1,
    );
    expect(out[0]).toBeCloseTo(1);
    expect(out[1]).toBeCloseTo(0);
    expect(out[2]).toBeCloseTo(0.2);
  });

  it("applique la normalisation ImageNet", () => {
    const out = resizeAndNormalize(
      solidImage(1, 1, [255, 255, 255, 255]),
      1,
      1,
      1,
      1,
      true,
    );
    expect(out[0]).toBeCloseTo((1 - 0.485) / 0.229);
    expect(out[1]).toBeCloseTo((1 - 0.456) / 0.224);
    expect(out[2]).toBeCloseTo((1 - 0.406) / 0.225);
  });

  it("ne lit que la zone recadrée", () => {
    // Pixel gauche noir, pixel droit blanc
    const pixels = new Uint8Array([0, 0, 0, 255, 255, 255, 255, 255]);
    const crop = { x1: 1, y1: 0, x2: 2, y2: 1 };
    const out = resizeAndNormalize(pixels, 2, 1, 1, 1, false, crop);
    expect(out[0]).toBeCloseTo(1);
  });
});

describe("generateDetectionCacheKey", () => {
  const image = { uri: "file:///a.jpg", width: 10, height: 20, fileSize: 30 };

  it("est stable pour une même image", () => {
    expect(generateDetectionCacheKey(image, 0.2, 0.4, 1)).toBe(
      generateDetectionCacheKey({ ...image }, 0.2, 0.4, 1),
    );
  });

  it("change avec l'image ou la version de l'index", () => {
    const key = generateDetectionCacheKey(image, 0.2, 0.4, 1);
    expect(generateDetectionCacheKey(image, 0.2, 0.4, 2)).not.toBe(key);
    expect(
      generateDetectionCacheKey({ ...image, uri: "file:///b.jpg" }, 0.2, 0.4, 1),
    ).not.toBe(key);
  });
});
