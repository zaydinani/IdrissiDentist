/**
 * Translation guard.
 * Always: every messages/<locale>.json has exactly the same keys as en.json, and every
 * content/<locale> folder has the same files as content/en.
 * With --strict (build:release): no locale may still be marked needsTranslation, and no
 * seed text may still use untranslated().
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { read, rel, report, walk, webRoot } from "./lib.mjs";

const strict = process.argv.includes("--strict");
const LOCALES = ["en", "fr", "ar"];
const problems = [];
const warnings = [];

const keysOf = (obj, prefix = "") =>
  Object.entries(obj).flatMap(([k, v]) =>
    k === "_meta"
      ? []
      : v && typeof v === "object" && !Array.isArray(v)
        ? keysOf(v, `${prefix}${k}.`)
        : [`${prefix}${k}`],
  );

const messagesDir = path.join(webRoot, "src/messages");
const load = (l) => JSON.parse(read(path.join(messagesDir, `${l}.json`)));
const en = load("en");
const enKeys = new Set(keysOf(en));

for (const locale of LOCALES.filter((l) => l !== "en")) {
  const file = path.join(messagesDir, `${locale}.json`);
  if (!existsSync(file)) {
    problems.push(`messages/${locale}.json is missing`);
    continue;
  }
  const data = load(locale);
  const keys = new Set(keysOf(data));
  for (const k of enKeys) if (!keys.has(k)) problems.push(`messages/${locale}.json missing "${k}"`);
  for (const k of keys)
    if (!enKeys.has(k)) problems.push(`messages/${locale}.json has extra "${k}"`);
  if (data._meta?.needsTranslation)
    (strict ? problems : warnings).push(`messages/${locale}.json still needs translation`);
}

const contentDir = path.join(webRoot, "src/content");
// Same file tree in every locale (index.ts, pages/care.ts…), compared by relative path.
const filesIn = (dir) =>
  existsSync(dir)
    ? walk(dir, () => true)
        .map((f) => path.relative(dir, f).split(path.sep).join("/"))
        .sort()
    : [];
const enFiles = filesIn(path.join(contentDir, "en"));
for (const locale of LOCALES.filter((l) => l !== "en")) {
  const dir = path.join(contentDir, locale);
  const files = filesIn(dir);
  for (const f of enFiles)
    if (!files.includes(f)) problems.push(`content/${locale}/${f} is missing`);
  for (const f of files) {
    if (!enFiles.includes(f)) problems.push(`content/${locale}/${f} has no EN source`);
    // Still the English copy: flagged needsTranslation, or re-exporting the EN page file.
    else if (/needsTranslation:\s*true|from "\.\.\/\.\.\/en\//.test(read(path.join(dir, f))))
      (strict ? problems : warnings).push(`content/${locale}/${f} still needs translation`);
  }
}

const seeds = walk(
  path.join(webRoot, "src/lib/data"),
  (f) => f.endsWith(".ts") && !f.endsWith("localize.ts"),
);
let untranslated = 0;
for (const f of seeds) untranslated += (read(f).match(/untranslated\(/g) ?? []).length;
if (untranslated)
  (strict ? problems : warnings).push(
    `${untranslated} seed text(s) still use untranslated() (${seeds
      .map(rel)
      .filter((f) => f.includes("seed"))
      .join(", ")})`,
  );

for (const w of warnings) console.log(`  ! ${w}`);
report(`i18n parity${strict ? " (strict)" : ""}`, problems);
