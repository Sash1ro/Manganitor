/** Télécharge l'image dans le navigateur. */
export async function exportImage(
  uri: string,
  fileName: string,
): Promise<void> {
  const res = await fetch(uri);
  if (!res.ok) throw new Error(`Image download failed (${res.status})`);

  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
