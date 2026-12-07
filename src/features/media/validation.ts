export const ALLOWED_MEDIA_FOLDERS = [
  "hero",
  "categories",
  "products",
  "about",
  "articles",
  "uploads",
] as const;

export type MediaFolder = (typeof ALLOWED_MEDIA_FOLDERS)[number];
export type AllowedImageFormat = "webp" | "png" | "jpeg";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

/**
 * Magic-byte image signature verification.
 * Strictly permits raster WebP, PNG, and JPEG (rejects SVG/HTML/script payloads).
 */
export function detectImageFormat(bytes: Uint8Array): AllowedImageFormat | null {
  if (bytes.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  // WEBP: "RIFF" (0..3) + "WEBP" (8..11)
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }

  return null;
}

export function normalizeMediaFolder(raw: string | null | undefined): MediaFolder {
  const cleaned = (raw ?? "").trim().toLowerCase();
  return (ALLOWED_MEDIA_FOLDERS as readonly string[]).includes(cleaned)
    ? (cleaned as MediaFolder)
    : "uploads";
}

/** Strips path separators, traversal sequences, and unsafe characters. */
export function sanitizeMediaSlug(rawFilename: string): string {
  const baseName = rawFilename.split(/[/\\]/).pop() ?? "";
  const withoutExt = baseName.replace(/\.[^.]+$/, "");
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return slug || "elab-image";
}

export function isBrowseableImageFile(filename: string): boolean {
  return /\.(webp|png|jpe?g|svg)$/i.test(filename);
}