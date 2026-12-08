import { mkdir, readdir, stat, unlink, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getAdminSession, recordUserActivity } from "@/features/admin/auth-store";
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

const PUBLIC_DIR = path.join(process.cwd(), "public");
const PUBLIC_IMAGES_DIR = path.join(PUBLIC_DIR, "images");
const PUBLIC_DOCS_DIR = path.join(PUBLIC_DIR, "docs");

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
    const fullPath = path.join(params.dirPath, entry.name);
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
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  const actor: RbacActor = {
    role: session.role,
    status: "ACTIVE",
    permissions: session.permissions,
  };
  if (!canManageMedia(actor)) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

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
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  const actor: RbacActor = {
    role: session.role,
    status: "ACTIVE",
    permissions: session.permissions,
  };
  if (!canManageMedia(actor)) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kindRaw = formData.get("kind");
    const folderRaw = formData.get("folder");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Please choose a file to upload." },
        { status: 400 }
      );
    }

    const kind: MediaKind = kindRaw === "pdf" ? "pdf" : "image";
    const bytes = new Uint8Array(await file.arrayBuffer());

    let rootDir: string;
    let urlPrefix: string;
    let folder: string;
    let ext: string;

    if (kind === "pdf") {
      if (bytes.length <= 0 || bytes.length > MAX_PDF_BYTES) {
        return NextResponse.json(
          { ok: false, error: "Upload failed: Please upload a PDF under 10 MB." },
          { status: 400 }
        );
      }
      if (!isValidPdfSignature(bytes)) {
        return NextResponse.json(
          { ok: false, error: "Unsupported file: Only valid PDF documents are allowed." },
          { status: 400 }
        );
      }
      rootDir = PUBLIC_DOCS_DIR;
      urlPrefix = "/docs";
      folder = normalizeDocFolder(typeof folderRaw === "string" ? folderRaw : undefined);
      ext = "pdf";
    } else {
      if (bytes.length <= 0 || bytes.length > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          {
            ok: false,
            error: "Upload failed: Please upload a PNG, JPG, or WebP image under 5 MB.",
          },
          { status: 400 }
        );
      }
      const detected = detectImageFormat(bytes);
      if (!detected) {
        return NextResponse.json(
          {
            ok: false,
            error: "Unsupported file: Only WebP, PNG, and JPG/JPEG images are allowed.",
          },
          { status: 400 }
        );
      }
      rootDir = PUBLIC_IMAGES_DIR;
      urlPrefix = "/images";
      folder = normalizeImageFolder(typeof folderRaw === "string" ? folderRaw : undefined);
      ext = detected === "jpeg" ? "jpg" : detected;
    }

    const slug = sanitizeMediaSlug(file.name);
    const filename = `${slug}-${Date.now().toString(36)}.${ext}`;
    const targetDir = path.join(rootDir, folder);
    const targetFile = path.join(targetDir, filename);

    if (!targetFile.startsWith(rootDir + path.sep)) {
      return NextResponse.json({ ok: false, error: "Invalid destination." }, { status: 400 });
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
      return NextResponse.json(
        {
          ok: false,
          error:
            "Direct disk upload is unavailable in read-only serverless hosting. Paste an HTTPS URL or pick an existing asset from the Library.",
        },
        { status: 422 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Unable to process file upload." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  const actor: RbacActor = {
    role: session.role,
    status: "ACTIVE",
    permissions: session.permissions,
  };
  if (!canManageMedia(actor)) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as { url?: unknown };
    const rawUrl = typeof body.url === "string" ? body.url.trim() : "";
    if (!rawUrl.startsWith("/images/") && !rawUrl.startsWith("/docs/")) {
      return NextResponse.json(
        { ok: false, error: "Only local /images/ or /docs/ files can be deleted." },
        { status: 400 }
      );
    }

    // Protect core brand logo from accidental deletion
    if (rawUrl === "/images/elab-logo.jpg" || rawUrl === "/images/elab-logo.svg") {
      return NextResponse.json(
        { ok: false, error: "Core brand logo cannot be deleted." },
        { status: 400 }
      );
    }

    const relative = rawUrl.replace(/^\/+/, "");
    const resolved = path.resolve(PUBLIC_DIR, relative);
    const insideImages = resolved.startsWith(PUBLIC_IMAGES_DIR + path.sep);
    const insideDocs = resolved.startsWith(PUBLIC_DOCS_DIR + path.sep);
    if (!insideImages && !insideDocs) {
      return NextResponse.json({ ok: false, error: "Invalid file path." }, { status: 400 });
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
      return NextResponse.json({ ok: false, error: "File not found." }, { status: 404 });
    }
    return NextResponse.json(
      { ok: false, error: "Unable to delete file on this environment." },
      { status: 500 }
    );
  }
}