import { DetectionResult } from "@/types";
import { needsConfirmation, otherCandidates } from "../confirmation";

const detection: DetectionResult = {
  label: "fairy_tail_tome_35",
  universe: "Fairy Tail",
  tome: "35",
  similarity: 0.748,
  confidence: 0.92,
  candidates: [
    { universe: "Fairy Tail", tome: "35", similarity: 0.748 },
    { universe: "Fairy Tail", tome: "12", similarity: 0.7 },
    { universe: "Bleach", tome: "35", similarity: 0.69 },
  ],
};

describe("needsConfirmation", () => {
  it("asks below 80% only", () => {
    expect(needsConfirmation(0.748)).toBe(true);
    expect(needsConfirmation(0.799)).toBe(true);
    expect(needsConfirmation(0.8)).toBe(false);
    expect(needsConfirmation(0.93)).toBe(false);
  });
});

describe("otherCandidates", () => {
  it("removes only the rejected volume", () => {
    expect(otherCandidates(detection).map((c) => [c.universe, c.tome])).toEqual(
      [
        ["Fairy Tail", "12"],
        ["Bleach", "35"],
      ],
    );
  });

  it("handles results cached without candidates", () => {
    expect(otherCandidates({ ...detection, candidates: undefined })).toEqual(
      [],
    );
  });
});
