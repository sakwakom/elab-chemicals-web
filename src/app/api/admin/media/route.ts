import { mkdir, readdir, stat, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getAdminSession, recordUserActivity } from "@/features/admin/auth-store";
import { hasCapability, type RbacActor } from "@/features/admin/rbac";
import {
  detectImageFormat,
  isBrowseableImageFile,
  MAX_IMAGE_BYTES,
  normalizeMediaFolder,
  sanitizeMediaSlug,
} from "@/features/media/validation";

export interface MediaLibraryItem {
  url: string;
  name: string;
  folder: string;
  sizeBytes: number;
}

const PUBLIC_IMAGES_DIR = path.join(process.cwd(), "public", "images");

function canManageMedia(actor: RbacActor): boolean {
  return (
    hasCapability(actor, "site:manage") ||
    hasCapability(actor, "catalog:write") ||
    hasCapability(actor, "articles:write")
  );
}

async function scanImagesDirectory(
  dirPath: string,
  relativeFolder: string,
  results: MediaLibraryItem[]
): Promise<void> {
  let entries;
  try {
    entries = await readdir(dirPath, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      const nextFolder = relativeFolder
        ? `${relativeFolder}/${entry.name}`
        : entry.name;
      await scanImagesDirectory(fullPath, nextFolder, results);
    } else if (entry.isFile() && isBrowseableImageFile(entry.name)) {
      try {
        const info = await stat(fullPath);
        const urlPath = relativeFolder
          ? `/images/${relativeFolder}/${entry.name}`
          : `/images/${entry.name}`;
        results.push({
          url: urlPath,
          name: entry.name,
          folder: relativeFolder || "root",
          sizeBytes: info.size,
        });
      } catch {
        // Ignore unreadable entries
      }
    }
  }
}

export async function GET() {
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

  const files: MediaLibraryItem[] = [];
  await scanImagesDirectory(PUBLIC_IMAGES_DIR, "", files);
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
    const folderRaw = formData.get("folder");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Please select an image file to upload." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        {
          ok: false,
          error: "Upload failed: Image must be non-empty and under 4 MB.",
        },
        { status: 400 }
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const detectedFormat = detectImageFormat(bytes);
    if (!detectedFormat) {
      return NextResponse.json(
        {
          ok: false,
          error: "Unsupported file: Only WebP, PNG, and JPG/JPEG images are allowed.",
        },
        { status: 400 }
      );
    }

    const folder = normalizeMediaFolder(
      typeof folderRaw === "string" ? folderRaw : undefined
    );
    const slug = sanitizeMediaSlug(file.name);
    const ext = detectedFormat === "jpeg" ? "jpg" : detectedFormat;
    const filename = `${slug}-${Date.now().toString(36)}.${ext}`;

    const targetDir = path.join(PUBLIC_IMAGES_DIR, folder);
    const targetFile = path.join(targetDir, filename);

    // Defense-in-depth path containment check
    if (!targetFile.startsWith(PUBLIC_IMAGES_DIR + path.sep)) {
      return NextResponse.json(
        { ok: false, error: "Invalid destination path." },
        { status: 400 }
      );
    }

    await mkdir(targetDir, { recursive: true });
    await writeFile(targetFile, bytes);

    const url = `/images/${folder}/${filename}`;
    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: session.role,
      action: "UPLOADED_MEDIA",
      target: url,
    });

    return NextResponse.json({
      ok: true,
      url,
      folder,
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
            "Direct disk upload is unavailable in read-only serverless hosting. Paste an HTTPS image URL or pick an existing /images/ asset from the Media Library.",
        },
        { status: 422 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Unable to process image upload." },
      { status: 500 }
    );
  }
}