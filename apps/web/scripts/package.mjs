/**
 * Builds the release, then zips the buyer package into release/template-dental-<version>.zip.
 * Leaves out git history, private image originals, internal planning (roadmap/, design/,
 * the session handoff file) and build output.
 */
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { repoRoot, webRoot } from "./lib.mjs";

const { version } = JSON.parse(readFileSync(path.join(repoRoot, "package.json"), "utf8"));
const skipBuild = process.argv.includes("--skip-build");
if (!skipBuild) execSync("node scripts/build-release.mjs", { cwd: webRoot, stdio: "inherit" });

const outDir = path.join(repoRoot, "release");
mkdirSync(outDir, { recursive: true });
const zip = path.join(outDir, `template-dental-${version}.zip`);

// git archive respects .gitignore and only includes committed files: what was reviewed ships.
const excludes = ["roadmap", "design", "CLAUDE.md", "apps/web/assets"]
  .map((p) => `":(exclude)${p}"`)
  .join(" ");
execSync(`git archive --format=zip --output "${zip}" HEAD -- . ${excludes}`, {
  cwd: repoRoot,
  stdio: "inherit",
});
console.log(`✓ Package written to ${path.relative(repoRoot, zip)}`);
