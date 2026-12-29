import { useState } from "react";
import { useRouter } from "expo-router";
import { useContributionStore } from "@/stores/useContributionStore";
import { useDetectionStore } from "@/stores/useDetectionStore";
import { Candidate } from "@/types";
import { otherCandidates } from "@/utils/confirmation";
import { useSaveDetection } from "./useSaveDetection";

/** Validation d'un résultat peu sûr : rien n'est enregistré avant la réponse. */
export function useDetectionConfirmation() {
  const router = useRouter();
  const save = useSaveDetection();
  const detection = useDetectionStore((s) => s.pendingDetection);
  const setDraftUri = useContributionStore((s) => s.setDraftUri);
  const [rejected, setRejected] = useState(false);

  const others = detection ? otherCandidates(detection) : [];

  const choose = async ({ universe, tome, similarity }: Candidate) => {
    if (!detection?.sourceUri) return;
    await save(
      {
        ...detection,
        label: `${universe}-${tome}`,
        universe,
        tome,
        similarity,
      },
      detection.sourceUri,
    );
    router.dismissTo({
      pathname: "/details",
      params: { title: universe, volume: tome },
    });
  };

  const contribute = () => {
    setDraftUri(detection?.sourceUri ?? null);
    router.dismissTo("/contribute");
  };

  return {
    detection,
    others,
    rejected,
    choose,
    contribute,
    reject: () => (others.length ? setRejected(true) : contribute()),
  };
}
