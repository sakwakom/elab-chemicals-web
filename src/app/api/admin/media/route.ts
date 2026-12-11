import { mkdir, readdir, stat, unlink, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { recordUserActivity } from "@/features/admin/auth-store";
import { jsonError, withAdminAuth } from "@/features/admin/http";
import { hasCapability, type RbacActor } from "@/features/admin/rbac";
import {
  detectImageFormat,
  isBrowseableImageFile,
  isBrowseablePdfFile,
  isValidPdfSignature,
  MAX_IMAGE_BYTES,
  MAX_PDF_BYTES,
  normalizeDocFolder,
  normalizeImageFolder,
  sanitizeMediaSlug,
  type MediaKind,
} from "@/features/media/validation";

export interface MediaLibraryItem {
  url: string;
  name: string;
  folder: string;
  kind: MediaKind;
  sizeBytes: number;
}

const PUBLIC_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), "public");
const PUBLIC_IMAGES_DIR = path.join(/* turbopackIgnore: true */ PUBLIC_DIR, "images");
const PUBLIC_DOCS_DIR = path.join(/* turbopackIgnore: true */ PUBLIC_DIR, "docs");

function canManageMedia(actor: RbacActor): boolean {
  return (
    hasCapability(actor, "site:manage") ||
    hasCapability(actor, "catalog:write") ||
    hasCapability(actor, "articles:write")
  );
}

async function scanDirectory(params: {
  dirPath: string;
  urlPrefix: string;
  relativeFolder: string;
  kind: MediaKind;
  matcher: (name: string) => boolean;
  results: MediaLibraryItem[];
}): Promise<void> {
  let entries;
  try {
    entries = await readdir(params.dirPath, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(/* turbopackIgnore: true */ params.dirPath, entry.name);
    if (entry.isDirectory()) {
      const nextFolder = params.relativeFolder
        ? `${params.relativeFolder}/${entry.name}`
        : entry.name;
      await scanDirectory({
        ...params,
        dirPath: fullPath,
        relativeFolder: nextFolder,
      });
    } else if (entry.isFile() && params.matcher(entry.name)) {
      try {
        const info = await stat(fullPath);
        const url = params.relativeFolder
          ? `${params.urlPrefix}/${params.relativeFolder}/${entry.name}`
          : `${params.urlPrefix}/${entry.name}`;
        params.results.push({
          url,
          name: entry.name,
          folder: params.relativeFolder || "root",
          kind: params.kind,
          sizeBytes: info.size,
        });
      } catch {
        // Skip unreadable file
      }
    }
  }
}

export async function GET(request: Request) {
  return withAdminAuth({ allow: canManageMedia }, async () => {
    const kindParam = new URL(request.url).searchParams.get("kind");
    const files: MediaLibraryItem[] = [];

    if (kindParam !== "pdf") {
      await scanDirectory({
        dirPath: PUBLIC_IMAGES_DIR,
        urlPrefix: "/images",
        relativeFolder: "",
        kind: "image",
        matcher: isBrowseableImageFile,
        results: files,
      });
    }

    if (kindParam !== "image") {
      await scanDirectory({
        dirPath: PUBLIC_DOCS_DIR,
        urlPrefix: "/docs",
        relativeFolder: "",
        kind: "pdf",
        matcher: isBrowseablePdfFile,
        results: files,
      });
    }

    files.sort((a, b) => a.url.localeCompare(b.url));
    return NextResponse.json({ ok: true, files });
  });
}

export async function POST(request: Request) {
  return withAdminAuth({ allow: canManageMedia }, async (session) => {
    try {
      const formData = await request.formData();
      const file = formData.get("file");
      const kindRaw = formData.get("kind");
      const folderRaw = formData.get("folder");

      if (!(file instanceof File)) {
        return jsonError(400, "Please choose a file to upload.");
      }

      const kind: MediaKind = kindRaw === "pdf" ? "pdf" : "image";
      const bytes = new Uint8Array(await file.arrayBuffer());

      let rootDir: string;
      let urlPrefix: string;
      let folder: string;
      let ext: string;

      if (kind === "pdf") {
        if (bytes.length <= 0 || bytes.length > MAX_PDF_BYTES) {
          return jsonError(400, "Upload failed: Please upload a PDF under 10 MB.");
        }
        if (!isValidPdfSignature(bytes)) {
          return jsonError(400, "Unsupported file: Only valid PDF documents are allowed.");
        }
        rootDir = PUBLIC_DOCS_DIR;
        urlPrefix = "/docs";
        folder = normalizeDocFolder(typeof folderRaw === "string" ? folderRaw : undefined);
        ext = "pdf";
      } else {
        if (bytes.length <= 0 || bytes.length > MAX_IMAGE_BYTES) {
          return jsonError(
            400,
            "Upload failed: Please upload a PNG, JPG, or WebP image under 5 MB."
          );
        }
        const detected = detectImageFormat(bytes);
        if (!detected) {
          return jsonError(
            400,
            "Unsupported file: Only WebP, PNG, and JPG/JPEG images are allowed."
          );
        }
        rootDir = PUBLIC_IMAGES_DIR;
        urlPrefix = "/images";
        folder = normalizeImageFolder(typeof folderRaw === "string" ? folderRaw : undefined);
        ext = detected === "jpeg" ? "jpg" : detected;
      }

      const slug = sanitizeMediaSlug(file.name);
      const filename = `${slug}-${Date.now().toString(36)}.${ext}`;
      const targetDir = path.join(/* turbopackIgnore: true */ rootDir, folder);
      const targetFile = path.join(/* turbopackIgnore: true */ targetDir, filename);

      if (!targetFile.startsWith(rootDir + path.sep)) {
        return jsonError(400, "Invalid destination.");
      }

      await mkdir(targetDir, { recursive: true });
      await writeFile(targetFile, bytes);

      const url = `${urlPrefix}/${folder}/${filename}`;
      recordUserActivity({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        action: kind === "pdf" ? "UPLOADED_PDF" : "UPLOADED_MEDIA",
        target: url,
      });

      return NextResponse.json({
        ok: true,
        url,
        folder,
        kind,
        name: filename,
        sizeBytes: bytes.length,
      });
    } catch (err) {
      const code =
        err && typeof err === "object" && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
        return jsonError(
          422,
          "Direct disk upload is unavailable in read-only serverless hosting. Paste an HTTPS URL or pick an existing asset from the Library."
        );
      }
      return jsonError(500, "Unable to process file upload.");
    }
  });
}

export async function DELETE(request: Request) {
  return withAdminAuth({ allow: canManageMedia }, async (session) => {
    try {
      const body = (await request.json()) as { url?: unknown };
      const rawUrl = typeof body.url === "string" ? body.url.trim() : "";
      if (!rawUrl.startsWith("/images/") && !rawUrl.startsWith("/docs/")) {
        return jsonError(400, "Only local /images/ or /docs/ files can be deleted.");
      }

      if (rawUrl === "/images/elab-logo.jpg" || rawUrl === "/images/elab-logo.svg") {
        return jsonError(400, "Core brand logo cannot be deleted.");
      }

      const relative = rawUrl.replace(/^\/+/, "");
      const resolved = path.resolve(/* turbopackIgnore: true */ PUBLIC_DIR, relative);
      const insideImages = resolved.startsWith(PUBLIC_IMAGES_DIR + path.sep);
      const insideDocs = resolved.startsWith(PUBLIC_DOCS_DIR + path.sep);
      if (!insideImages && !insideDocs) {
        return jsonError(400, "Invalid file path.");
      }

      await unlink(resolved);
      recordUserActivity({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        action: "DELETED_MEDIA",
        target: rawUrl,
      });

      return NextResponse.json({ ok: true, deletedUrl: rawUrl });
    } catch (err) {
      const code =
        err && typeof err === "object" && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      if (code === "ENOENT") {
        return jsonError(404, "File not found.");
      }
      return jsonError(500, "Unable to delete file on this environment.");
    }
  });
}