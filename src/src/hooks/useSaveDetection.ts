import { addToHistory } from "@/services/historyService";
import { useDetectionStore } from "@/stores/useDetectionStore";
import { useHistoryStore } from "@/stores/useHistoryStore";
import { DetectionResult, RESULT, TYPE } from "@/types";
import { useAsyncAction } from "./useAsyncAction";

/** Enregistre un scan dans l'historique et en fait le résultat affiché. */
export function useSaveDetection() {
  const run = useAsyncAction();
  const setDetect = useDetectionStore((s) => s.setCurrentDetection);
  const prependHistory = useHistoryStore((s) => s.prependHistory);

  return async (result: DetectionResult, sourceUri: string) => {
    let imageUri = sourceUri;

    const historyResult = await run(
      () =>
        addToHistory(
          result.universe,
          Number(result.tome),
          sourceUri,
          result.confidence,
          result.similarity,
          RESULT.SUCCESS,
          TYPE.DETECTION,
          result.box,
        ),
      {
        loadingText: "Loading result...",
        errorMessage: "Error while loading the result, please try again.",
      },
    );

    if (historyResult?.data) {
      prependHistory(historyResult.data);
      if (historyResult.data.image_64) {
        imageUri = `data:image/jpeg;base64,${historyResult.data.image_64}`;
      }
    }

    setDetect({
      ...result,
      imageUri,
      sourceUri,
      historyId: historyResult?.data?.id,
    });
  };
}
