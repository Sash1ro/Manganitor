import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

/** Ouvre le menu de partage du téléphone (enregistrer, envoyer...). */
export async function exportImage(
  uri: string,
  fileName: string,
): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Sharing is not available on this device");
  }

  const target = `${FileSystem.cacheDirectory}${fileName}`;

  if (uri.startsWith("data:")) {
    const base64 = uri.slice(uri.indexOf(",") + 1);
    await FileSystem.writeAsStringAsync(target, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });
  } else if (/^https?:/.test(uri)) {
    const { status } = await FileSystem.downloadAsync(uri, target);
    if (status !== 200) throw new Error(`Cover download failed (${status})`);
  } else {
    await FileSystem.copyAsync({ from: uri, to: target });
  }

  const extension = fileName.split(".").pop();
  await Sharing.shareAsync(target, {
    mimeType: extension === "jpg" ? "image/jpeg" : `image/${extension}`,
  });
}
