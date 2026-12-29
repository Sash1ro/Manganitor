import { useRouter } from "expo-router";
import { addToHistory, removeHistory } from "@/services/historyService";
import { useContributionStore } from "@/stores/useContributionStore";
import { useDetectionStore } from "@/stores/useDetectionStore";
import { useHistoryStore } from "@/stores/useHistoryStore";
import { Candidate, RESULT, TYPE } from "@/types";
import { useAsyncAction } from "./useAsyncAction";

/** Remplace le résultat de l'IA par un autre candidat, y compris dans l'historique. */
export function useDetectionCorrection() {
  const router = useRouter();
  const run = useAsyncAction();
  const detection = useDetectionStore((s) => s.currentDetection);
  const setDetect = useDetectionStore((s) => s.setCurrentDetection);
  const prependHistory = useHistoryStore((s) => s.prependHistory);
  const removeHistoryItem = useHistoryStore((s) => s.removeHistoryItem);
  const setDraftUri = useContributionStore((s) => s.setDraftUri);

  const correct = async ({ universe, tome, similarity }: Candidate) => {
    if (!detection?.sourceUri) return;
    const { sourceUri, historyId: oldId } = detection;

    // On ajoute avant de supprimer : en cas d'erreur, le scan n'est pas perdu
    const saved = await run(
      () =>
        addToHistory(
          universe,
          Number(tome),
          sourceUri,
          detection.confidence,
          similarity,
          RESULT.SUCCESS,
          TYPE.DETECTION,
          detection.box,
        ),
      {
        loadingText: "Updating result...",
        errorMessage: "Error while updating the result, please try again.",
      },
    );
    if (!saved?.data) return;

    prependHistory(saved.data);
    setDetect({
      ...detection,
      label: `${universe}-${tome}`,
      universe,
      tome,
      similarity,
      imageUri: `data:image/jpeg;base64,${saved.data.image_64}`,
      historyId: saved.data.id,
    });
    router.setParams({ title: universe, volume: tome });

    if (!oldId) return;
    await run(
      async () => {
        await removeHistory(oldId);
        removeHistoryItem(oldId);
      },
      {
        useLoading: false,
        errorMessage: "The previous result could not be removed from history.",
      },
    );
  };

  /** Aucun candidat n'est bon : on retire le scan et on propose de l'ajouter. */
  const reject = async () => {
    if (!detection?.sourceUri) return;
    const { sourceUri, historyId } = detection;

    if (historyId) {
      const removed = await run(
        async () => {
          await removeHistory(historyId);
          return true;
        },
        {
          loadingText: "Removing result...",
          errorMessage: "Error while removing the result, please try again.",
        },
      );
      if (!removed) return;
      removeHistoryItem(historyId);
    }

    setDetect(null);
    setDraftUri(sourceUri);
    router.push("/contribute");
  };

  return { detection, correct, reject };
}
