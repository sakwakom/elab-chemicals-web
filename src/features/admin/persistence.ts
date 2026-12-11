import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import type { ProductFactSheet } from "@/features/catalog/schema";
import type { EditorialArticle } from "./editorial";
import type { DynamicPage } from "./pages";
import type { SiteConfig } from "./site-defaults";

export interface PersistedCmsState {
  siteConfig?: SiteConfig;
  products?: ProductFactSheet[];
  articles?: EditorialArticle[];
  dynamicPages?: DynamicPage[];
  updatedAt: string;
}

export interface PersistenceWriteResult {
  ok: boolean;
  error?: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const STATE_FILE = path.join(DATA_DIR, "cms-state.json");

export function readPersistedCmsState(): PersistedCmsState | null {
  try {
    if (!existsSync(STATE_FILE)) return null;
    const raw = readFileSync(STATE_FILE, "utf8");
    const parsed = JSON.parse(raw) as PersistedCmsState;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function writePersistedCmsState(
  state: Omit<PersistedCmsState, "updatedAt">
): PersistenceWriteResult {
  try {
    mkdirSync(DATA_DIR, { recursive: true });
    const payload: PersistedCmsState = {
      ...state,
      updatedAt: new Date().toISOString(),
    };
    writeFileSync(STATE_FILE, JSON.stringify(payload, null, 2), "utf8");
    return { ok: true };
  } catch (err) {
    const code =
      err && typeof err === "object" && "code" in err
        ? String((err as { code?: unknown }).code)
        : "UNKNOWN";
    return {
      ok: false,
      error: `Disk persistence failed (${code}). Saved in active instance memory only.`,
    };
  }
}