const IMAGE_TYPE_RE = /^data:image\/(\w+)|\.(jpe?g|png|webp)(?:$|\?)/i;

export function exportFileName(
  title: string,
  volume: string,
  uri: string,
): string {
  const slug = `${title} tome ${volume}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const match = IMAGE_TYPE_RE.exec(uri);
  const type = (match?.[1] ?? match?.[2] ?? "jpg").toLowerCase();
  return `${slug}.${type === "jpeg" ? "jpg" : type}`;
}
