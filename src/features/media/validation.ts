export const ALLOWED_IMAGE_FOLDERS = [
  "hero",
  "categories",
  "products",
  "about",
  "articles",
  "uploads",
] as const;

export const ALLOWED_DOC_FOLDERS = [
  "sds",
  "tds",
  "conduct",
  "uploads",
] as const;

export type ImageFolder = (typeof ALLOWED_IMAGE_FOLDERS)[number];
export type DocFolder = (typeof ALLOWED_DOC_FOLDERS)[number];
export type MediaKind = "image" | "pdf";
export type AllowedImageFormat = "webp" | "png" | "jpeg";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Magic-byte image verification (strictly permits WebP, PNG, JPEG; rejects SVG/HTML).
 */
export function detectImageFormat(bytes: Uint8Array): AllowedImageFormat | null {
  if (bytes.length < 12) return null;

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

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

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

/** Magic-byte PDF verification: `%PDF-` signature within first 16 bytes. */
export function isValidPdfSignature(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  const limit = Math.min(bytes.length - 5, 16);
  for (let i = 0; i <= limit; i++) {
    if (
      bytes[i] === 0x25 && // %
      bytes[i + 1] === 0x50 && // P
      bytes[i + 2] === 0x44 && // D
      bytes[i + 3] === 0x46 && // F
      bytes[i + 4] === 0x2d // -
    ) {
      return true;
    }
  }
  return false;
}

export function normalizeImageFolder(raw: string | null | undefined): ImageFolder {
  const cleaned = (raw ?? "").trim().toLowerCase();
  return (ALLOWED_IMAGE_FOLDERS as readonly string[]).includes(cleaned)
    ? (cleaned as ImageFolder)
    : "uploads";
}

export function normalizeDocFolder(raw: string | null | undefined): DocFolder {
  const cleaned = (raw ?? "").trim().toLowerCase();
  return (ALLOWED_DOC_FOLDERS as readonly string[]).includes(cleaned)
    ? (cleaned as DocFolder)
    : "sds";
}

export function sanitizeMediaSlug(rawFilename: string): string {
  const baseName = rawFilename.split(/[/\\]/).pop() ?? "";
  const withoutExt = baseName.replace(/\.[^.]+$/, "");
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return slug || "elab-asset";
}

export function isBrowseableImageFile(filename: string): boolean {
  return /\.(webp|png|jpe?g|svg)$/i.test(filename);
}

export function isBrowseablePdfFile(filename: string): boolean {
  return /\.pdf$/i.test(filename);
}

/** Validates Google Maps embed URLs (also extracts src if a full <iframe> snippet is pasted). */
export function extractGoogleMapEmbedUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let candidate = trimmed;
  const srcMatch = /src\s*=\s*["']([^"']+)["']/i.exec(trimmed);
  if (srcMatch?.[1]) {
    candidate = srcMatch[1].trim();
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    const isGoogleHost =
      host === "www.google.com" ||
      host === "google.com" ||
      host === "maps.google.com";
    if (!isGoogleHost || !parsed.pathname.startsWith("/maps/embed")) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}