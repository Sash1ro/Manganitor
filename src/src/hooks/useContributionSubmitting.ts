import { useState } from "react";
import { useAsyncAction } from "./useAsyncAction";
import { useMessageStore } from "@/stores/useMessageStore";
import { uploadToContribute } from "@/services/contributionService";
import { addLocalVolume } from "@/services/indexSync/indexManager";
import { embedImage } from "@/services/mangaClassifier/classify";
import { ImagePickerAsset } from "expo-image-picker";

/** La contribution est déjà envoyée : un échec ici ne doit pas la bloquer. */
async function learnLocally(
  title: string,
  volume: number,
  asset: ImagePickerAsset,
): Promise<boolean> {
  try {
    await addLocalVolume(title, volume, await embedImage(asset));
    return true;
  } catch (error) {
    console.warn(error);
    return false;
  }
}

export function useContributionSubmitting() {
  const [title, setTitle] = useState("");
  const [volume, setVolume] = useState("");
  const run = useAsyncAction();
  const showError = useMessageStore((s) => s.showError);
  const showMessage = useMessageStore((s) => s.showMessage);

  const submitContrib = async (
    asset: ImagePickerAsset | null,
    clearImage: () => void,
  ) => {
    const volumeNumber = Number(volume.trim());
    const trimmedTitle = title.trim();

    if (!asset?.uri) {
      showError("Image required", "Invalid field");
      return;
    }

    if (!trimmedTitle) {
      showError("Universe required", "Invalid field");
      return;
    }

    if (!volumeNumber || isNaN(volumeNumber)) {
      showError("Volume required", "Invalid field");
      return;
    }

    await run(
      async () => {
        await uploadToContribute(trimmedTitle, volumeNumber, asset.uri);
        const learned = await learnLocally(trimmedTitle, volumeNumber, asset);
        showMessage(
          learned
            ? "You can already scan this volume on this device. Everyone else can after tonight's update."
            : "This volume will be recognized after tonight's update.",
          "Thank you!",
        );
        setTitle("");
        setVolume("");
        clearImage();
      },
      {
        loadingText: "Submitting contribution...",
        errorMessage: "Error while submitting, please retry later.",
      },
    );
  };

  return {
    title,
    volume,
    submit: submitContrib,
    setTitle,
    setVolume,
  };
}
