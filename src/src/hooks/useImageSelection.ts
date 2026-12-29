import { useCallback, useState } from "react";
import { ImagePickerAsset } from "expo-image-picker";
import { pickImage } from "@/utils/pickImage";
import { takePhoto } from "@/utils/takePhoto";
import { useAsyncAction } from "./useAsyncAction";

export function useImageSelection() {
  const [asset, setAsset] = useState<ImagePickerAsset | null>(null);
  const run = useAsyncAction();

  const select = async (source: "library" | "camera") => {
    const isLibrary = source === "library";
    const picked = await run(isLibrary ? pickImage : takePhoto, {
      useLoading: isLibrary,
      loadingText: "Loading image...",
      errorMessage: "Error while uploading image, please try again.",
    });
    if (picked) setAsset(picked);
  };

  const setFromUri = useCallback(
    (uri: string) => setAsset({ uri, width: 0, height: 0 }),
    [],
  );

  return {
    asset,
    hasImage: asset !== null,
    pickFromLibrary: () => select("library"),
    takePicture: () => select("camera"),
    setFromUri,
    clear: () => setAsset(null),
  };
}
