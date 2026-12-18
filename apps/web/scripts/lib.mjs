import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const repoRoot = path.resolve(webRoot, "../..");

/** Recursively lists files under dir whose name matches the filter. */
export function walk(
  dir,
  filter = () => true,
  skip = ["node_modules", ".next", "release", "coverage"],
) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (skip.includes(entry)) continue;
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full, filter, skip));
    else if (filter(full)) out.push(full);
  }
  return out;
}

export const read = (file) => readFileSync(file, "utf8");
export const rel = (file) => path.relative(repoRoot, file).replaceAll("\\", "/");

export function report(name, problems) {
  if (problems.length === 0) {
    console.log(`✓ ${name}`);
    return;
  }
  console.error(`✗ ${name}: ${problems.length} problem(s)`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exitCode = 1;
}
