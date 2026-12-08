#!/usr/bin/env node
/**
 * check-lucide-icons.mjs — verify every lucide-react icon import exists
 * in the INSTALLED version of lucide-react.
 *
 * Why
 * ---
 * check-admin-exports.mjs deliberately skips bare (node_modules) specifiers,
 * because resolving a package's "exports" map reliably requires the bundler.
 * But a typo'd or removed lucide icon (e.g. an icon renamed in a newer
 * version) resolves to `undefined` at runtime and produces exactly React's
 * "Element type is invalid: ... but got: undefined" error.
 *
 * This script closes that gap: it reads the ACTUAL exports of the
 * lucide-react package installed in node_modules and verifies every icon
 * name imported anywhere under src/ is among them.
 *
 * Usage
 * -----
 *   node scripts/check-lucide-icons.mjs
 *
 * Run from the project root (the directory that contains node_modules and
 * src). Exit code: 0 if every imported icon exists; 1 if any is missing.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const SRC = join(process.cwd(), "src");
if (!existsSync(SRC)) {
  console.error(`No src/ directory found in ${process.cwd()}`);
  process.exit(2);
}

// Load the ACTUAL installed lucide-react. Dynamic import resolves from
// cwd's node_modules, so this reflects exactly what Next.js bundles.
let lucide;
try {
  lucide = await import("lucide-react");
} catch (err) {
  console.error(
    `Could not import lucide-react from node_modules.\n` +
      `Is it installed? Run \`npm ls lucide-react\` to check.\n` +
      `Underlying error: ${err.message}`
  );
  process.exit(2);
}
const exported = new Set(Object.keys(lucide));

const TS_EXT = [".tsx", ".ts", ".jsx", ".js"];
const IGNORE_DIRS = new Set(["node_modules", ".next", ".git", "dist", "build"]);

function walk(dir, acc = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(e.name) || e.name.startsWith(".")) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (TS_EXT.includes(extname(e.name))) acc.push(p);
  }
  return acc;
}

const files = walk(SRC);
/** name -> [{ file, line }] */
const imported = new Map();
const re = /import\s+\{([^}]+)\}\s+from\s+["']lucide-react["']/g;

for (const f of files) {
  const src = readFileSync(f, "utf8");
  // Strip comments so regexes don't match inside them.
  const clean = src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  let m;
  while ((m = re.exec(clean))) {
    const lineNo = clean.slice(0, m.index).split("\n").length;
    for (let piece of m[1].split(",")) {
      piece = piece.trim();
      if (!piece) continue;
      if (/^type\s+/.test(piece)) continue; // import { type X } — erased
      const name = piece.replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim();
      if (!name) continue;
      if (!imported.has(name)) imported.set(name, []);
      imported.get(name).push({ file: f, line: lineNo });
    }
  }
}

let missing = 0;
for (const [name, refs] of [...imported.entries()].sort((a, b) =>
  a[0].localeCompare(b[0])
)) {
  if (!exported.has(name)) {
    missing++;
    const rel = refs.map((r) => `    ${r.file}:${r.line}`);
    console.error(
      `✗ ${name} — NOT exported by installed lucide-react\n` +
        rel.slice(0, 3).join("\n") +
        (refs.length > 3 ? `\n    ...and ${refs.length - 3} more` : "")
    );
  }
}

console.log(
  `\n${imported.size} distinct lucide icon(s) imported across ${files.length} file(s).`
);
console.log(`Installed lucide-react exports ${exported.size} names.`);
if (missing === 0) {
  console.log("OK — every imported icon exists in the installed version.");
  process.exit(0);
} else {
  console.error(`FAIL — ${missing} missing icon(s) above.`);
  console.error(
    'Fix: either rename the import to the correct icon name, or `npm install lucide-react@latest` if you need a newer icon set.'
  );
  process.exit(1);
}
