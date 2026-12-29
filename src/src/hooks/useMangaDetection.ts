import { useRouter } from "expo-router";
import { ImagePickerAsset } from "expo-image-picker";
import { classifyManga } from "@/services/mangaClassifier/classify";
import {
  DEF_CONFIDENCE,
  DEF_SIMILARITY,
} from "@/services/mangaClassifier/classifyCore";
import { useContributionStore } from "@/stores/useContributionStore";
import { useMessageStore } from "@/stores/useMessageStore";
import { useDetectionStore } from "@/stores/useDetectionStore";
import { needsConfirmation } from "@/utils/confirmation";
import { useAsyncAction } from "./useAsyncAction";
import { useSaveDetection } from "./useSaveDetection";

export function useMangaDetection() {
  const router = useRouter();
  const run = useAsyncAction();
  const save = useSaveDetection();
  const setPending = useDetectionStore((s) => s.setPendingDetection);
  const setDraftUri = useContributionStore((s) => s.setDraftUri);
  const showError = useMessageStore((s) => s.showError);

  return async (asset: ImagePickerAsset) => {
    const result = await run(
      () => classifyManga(asset, DEF_CONFIDENCE, DEF_SIMILARITY),
      {
        loadingText: "AI identification...",
        errorMessage: "Error while detecting your manga, please try again.",
      },
    );

    // Échec de l'analyse, déjà signalé : le manga n'est pas forcément inconnu
    if (result === undefined) return;

    if (!result) {
      showError(
        "This manga does not appear in the index, or the shot is too unclear.",
        "Not found",
        {
          label: "Add this manga",
          onPress: () => {
            setDraftUri(asset.uri);
            router.push("/contribute");
          },
        },
      );
      return;
    }

    const sourceUri = result.imageUri ?? asset.uri;

    if (needsConfirmation(result.similarity)) {
      setPending({ ...result, sourceUri });
      router.push("/confirm");
      return;
    }

    await save(result, sourceUri);
    router.push({
      pathname: "/details",
      params: { title: result.universe, volume: String(result.tome) },
    });
  };
}
