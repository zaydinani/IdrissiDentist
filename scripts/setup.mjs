/**
 * One-command setup on a fresh machine: checks Node, installs packages, creates
 * .env.local from the example, and installs the Playwright browser for e2e tests.
 */
import { execSync } from "node:child_process";
import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 12)) {
  console.error(
    `Node ${process.versions.node} found; this project needs Node 22.12 or newer (see .nvmrc).`,
  );
  process.exit(1);
}

const run = (cmd) => execSync(cmd, { cwd: root, stdio: "inherit" });
run("npm ci");

const example = path.join(root, "apps/web/.env.example");
const local = path.join(root, "apps/web/.env.local");
if (!existsSync(local)) {
  copyFileSync(example, local);
  console.log("✓ Created apps/web/.env.local (demo needs no secrets).");
}

run("npx -w apps/web playwright install chromium");
console.log("\n✓ Ready. Start with: npm run dev  →  http://localhost:3000");
