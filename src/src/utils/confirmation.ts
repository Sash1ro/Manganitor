import { Candidate, DetectionResult } from "@/types";

export const CONFIRM_SIMILARITY = 0.8;

export const needsConfirmation = (similarity: number): boolean =>
  similarity < CONFIRM_SIMILARITY;

export const otherCandidates = ({
  universe,
  tome,
  candidates = [],
}: DetectionResult): Candidate[] =>
  candidates.filter((c) => c.universe !== universe || c.tome !== tome);
