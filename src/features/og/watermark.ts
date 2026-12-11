import { readFile } from "fs/promises";
import path from "path";
import sharp from "sharp";

const PUBLIC_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), "public");

export async function loadImageBuffer(rawUrl: string): Promise<Buffer | null> {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    const cleanRel = trimmed.replace(/^\/+/, "");
    const resolved = path.resolve(PUBLIC_DIR, cleanRel);
    if (!resolved.startsWith(PUBLIC_DIR + path.sep)) return null;
    try {
      return await readFile(resolved);
    } catch {
      return null;
    }
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    const res = await fetch(parsed.toString(), {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

export async function renderWatermarkedOgPng(params: {
  imageUrl: string;
  logoUrl?: string;
  watermarkOpacity?: number; // e.g., 0.3 for 30%, 0.2 for 20%, 0 for none
  containMode?: boolean;
}): Promise<Buffer | null> {
  const baseBuf = await loadImageBuffer(params.imageUrl);
  if (!baseBuf) return null;

  try {
    const basePipeline = params.containMode
      ? sharp(baseBuf).resize(1200, 630, {
          fit: "contain",
          background: { r: 248, g: 250, b: 252, alpha: 1 },
        })
      : sharp(baseBuf).resize(1200, 630, {
          fit: "cover",
          position: "center",
        });

    const alphaScale = Math.max(0, Math.min(1, params.watermarkOpacity ?? 0));
    if (alphaScale <= 0) {
      return await basePipeline.png().toBuffer();
    }

    const logoBuf = await loadImageBuffer(params.logoUrl || "/images/elab-logo.jpg");
    if (!logoBuf) {
      return await basePipeline.png().toBuffer();
    }

    const { data, info } = await sharp(logoBuf)
      .resize({ width: 520, fit: "inside" })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    for (let i = 3; i < data.length; i += 4) {
      data[i] = Math.round(data[i] * alphaScale);
    }

    const watermarkPng = await sharp(data, {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .png()
      .toBuffer();

    return await basePipeline
      .composite([{ input: watermarkPng, gravity: "center" }])
      .png()
      .toBuffer();
  } catch (err) {
    console.error("[elab-og-watermark-error]", err);
    return null;
  }
}