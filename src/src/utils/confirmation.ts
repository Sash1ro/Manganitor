import { Candidate, DetectionResult } from "@/types";

/** En dessous de ce score, on demande à l'utilisateur de valider le résultat. */
export const CONFIRM_SIMILARITY = 0.75;

export const needsConfirmation = (similarity: number): boolean =>
  similarity < CONFIRM_SIMILARITY;

/** Les autres tomes à proposer quand le premier résultat est faux. */
export const otherCandidates = ({
  universe,
  tome,
  candidates = [],
}: DetectionResult): Candidate[] =>
  candidates.filter((c) => c.universe !== universe || c.tome !== tome);
