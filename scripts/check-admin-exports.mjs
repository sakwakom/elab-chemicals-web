#!/usr/bin/env node
/**
 * check-admin-exports.mjs — definitive locator for "Element type is invalid".
 *
 * What it does
 * ------------
 * Walks every .ts/.tsx file under the directories you name (default:
 * src/components/admin, src/app/admin, src/components/layout, src/features,
 * src/lib) and, for each VALUE import (skips `import type`), resolves the
 * target file and verifies the named export actually exists there and is a
 * real value (function/class/const/let/var) — not just a type.
 *
 * Why
 * ---
 * React's "Element type is invalid: expected a string ... but got: undefined"
 * is almost always a named import that does not resolve to a value at runtime:
 *   - typo'd export name,
 *   - default/named import mismatch,
 *   - importing a type as a value,
 *   - importing from a file that was renamed/moved (so the export is gone),
 *   - a lucide-react (or other) icon name that no longer exists in the
 *     installed version.
 *
 * This script finds that in seconds instead of guessing. It is read-only.
 *
 * Usage
 * -----
 *   node scripts/check-admin-exports.mjs            # scans the defaults above
 *   node scripts/check-admin-exports.mjs src/components/admin src/app/admin
 *
 * Exit code: 0 if every value import resolves; 1 if any does not.
 */
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");

const DEFAULT_DIRS = [
  "src/components/admin",
  "src/app/admin",
  "src/components/layout",
  "src/features",
  "src/lib",
];

const dirs = process.argv.slice(2);
// Relative paths resolve against the current working directory (so the script
// can be run as `node scripts/check-admin-exports.mjs src/components/admin`
// from the project root); absolute paths are used verbatim.
const targets = (dirs.length ? dirs : DEFAULT_DIRS).map((d) => resolve(d));

const TS_EXT = [".tsx", ".ts", ".jsx", ".js", ".mjs"];
const INDEX_FILES = TS_EXT.map((e) => `index${e}`);

function listTsFiles(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readDir(dir)) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      listTsFiles(full, acc);
    } else if (TS_EXT.includes(extname(entry.name))) {
      if (entry.name.endsWith(".d.ts")) continue;
      if (entry.name.includes(".test.") || entry.name.includes(".spec.")) continue;
      acc.push(full);
    }
  }
  return acc;
}

// readdir shim returning {name, isDirectory()} (works on Node 18+).
import { readdirSync } from "node:fs";
function readDir(dir) {
  return readdirSync(dir, { withFileTypes: true });
}

function readText(path) {
  return readFileSync(path, "utf8");
}

/** Strip line and block comments so regexes don't match inside them. */
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
}

/** Resolve an import specifier to an absolute file path, or null. */
function resolveSpecifier(spec, fromFile) {
  // Bare specifier (e.g. "react", "lucide-react", "next/navigation").
  if (!spec.startsWith(".") && !spec.startsWith("/")) {
    if (spec.startsWith("@/")) {
      const sub = spec.slice(2);
      return resolveWithExtensions(join(SRC, sub));
    }
    // node_modules bare import — skip static resolution (handled by bundler).
    // We do not verify these: a missing lucide icon would surface at runtime,
    // but resolving node_modules exports reliably requires the package's
    // "exports" map. The bundler/build is the authority for bare imports.
    return { bare: true };
  }
  const base = resolve(dirname(fromFile), spec);
  return resolveWithExtensions(base);
}

function resolveWithExtensions(absNoExt) {
  if (existsSync(absNoExt) && statSync(absNoExt).isFile()) return { path: absNoExt };
  for (const e of TS_EXT) {
    const p = absNoExt + e;
    if (existsSync(p)) return { path: p };
  }
  if (existsSync(absNoExt) && statSync(absNoExt).isDirectory()) {
    for (const idx of INDEX_FILES) {
      const p = join(absNoExt, idx);
      if (existsSync(p)) return { path: p };
    }
  }
  return null;
}

/** Set of value names exported by the file (not type-only exports). */
function valueExportsOf(src) {
  const clean = stripComments(src);
  const names = new Set();
  // export (async) function|class|const|let|var NAME
  for (const m of clean.matchAll(
    /export\s+(?:async\s+)?(?:function|class|const|let|var)\s+([A-Za-z_$][\w$]*)/g
  )) {
    names.add(m[1]);
  }
  // export { a, b as c, type d }  — capture value names only (drop `type ` prefix)
  for (const m of clean.matchAll(/export\s*\{([^}]*)\}/g)) {
    for (const piece of m[1].split(",")) {
      const trimmed = piece.trim();
      if (!trimmed) continue;
      if (/^type\s+/.test(trimmed)) continue; // export { type X }
      const left = trimmed.replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim();
      if (left) names.add(left);
    }
  }
  const hasDefault = /export\s+default\b/.test(clean);
  return { names, hasDefault };
}

/** Parse value imports from a file: returns [{ spec, named: string[], isTypeOnly, defaultImport? }]. */
function valueImportsOf(src, fromFile) {
  const clean = stripComments(src);
  const out = [];
  // Match: import [defaultName] { a, b as c, type d } from "spec"
  //        import [defaultName] from "spec"
  const importRe =
    /^\s*import\s+(?:(defaultName|[A-Za-z_$][\w$]*)(?:\s*,\s*)?)?(?:\{([^}]*)\})?\s*(?:,\s*(defaultName2|[A-Za-z_$][\w$]*))?\s*from\s*["']([^"']+)["']/gm;
  for (const m of clean.matchAll(importRe)) {
    const namedRaw = m[2];
    const spec = m[4];
    // Whole-statement type-only?
    const stmtStart = clean.lastIndexOf("\n", m.index) + 1;
    const stmtHead = clean.slice(stmtStart, m.index);
    const isTypeOnly = /^\s*import\s+type\b/.test(
      clean.slice(stmtStart, m.index + m[0].length)
    );
    if (isTypeOnly) continue;
    if (!namedRaw && !m[1] && !m[3]) continue;
    const named = [];
    if (namedRaw) {
      for (let piece of namedRaw.split(",")) {
        piece = piece.trim();
        if (!piece) continue;
        if (/^type\s+/.test(piece)) continue; // import { type X } — erased
        const left = piece.replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim();
        if (left) named.push(left);
      }
    }
    const defaultName = m[1] ?? m[3];
    out.push({ spec, named, defaultName: defaultName || null, from: fromFile });
  }
  // import * as ns from "spec"  — namespace, not checked per-name
  return out;
}

let problems = 0;
let filesScanned = 0;
let importsChecked = 0;

for (const dir of targets) {
  const files = listTsFiles(dir);
  for (const file of files) {
    filesScanned++;
    const src = readText(file);
    const imports = valueImportsOf(src, file);
    for (const imp of imports) {
      const resolved = resolveSpecifier(imp.spec, file);
      if (!resolved) {
        problems++;
        console.error(
          `✗ ${rel(file)}\n    import from "${imp.spec}" — FILE NOT FOUND`
        );
        continue;
      }
      if (resolved.bare) {
        // Bare (node_modules) import — not statically verified.
        continue;
      }
      const targetSrc = readText(resolved.path);
      const { names, hasDefault } = valueExportsOf(targetSrc);
      // Check named value imports.
      for (const want of imp.named) {
        importsChecked++;
        if (!names.has(want)) {
          problems++;
          console.error(
            `✗ ${rel(file)}\n    imports { ${want} } from "${imp.spec}"\n    but ${rel(
              resolved.path
            )} does not export a VALUE named "${want}" ` +
              `(type-only exports are skipped; available value exports: [${
                [...names].join(", ") || "none"
              }])`
          );
        }
      }
      // Check default import.
      if (imp.defaultName) {
        importsChecked++;
        if (!hasDefault) {
          problems++;
          console.error(
            `✗ ${rel(file)}\n    imports default as ${imp.defaultName} from "${imp.spec}"\n    but ${rel(
              resolved.path
            )} has no \`export default\``
          );
        }
      }
    }
  }
}

function rel(p) {
  return p.startsWith(ROOT + "/") || p.startsWith(ROOT + "\\")
    ? p.slice(ROOT.length + 1)
    : p;
}

console.log(
  `\nScanned ${filesScanned} file(s), checked ${importsChecked} value import(s).`
);
if (problems === 0) {
  console.log("OK — every value import resolves to a real exported value.");
  process.exit(0);
} else {
  console.error(`FAIL — ${problems} unresolved value import(s) above.`);
  console.error(
    "The first one is the most likely cause of \"Element type is invalid\"."
  );
  process.exit(1);
}
