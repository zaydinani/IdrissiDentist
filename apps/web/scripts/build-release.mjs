/**
 * The build a buyer receives. Stops at the first failing gate:
 * full check → leaks → no placeholders → translations complete → production build
 * with the component kit switched off.
 */
import { execSync } from "node:child_process";
import { webRoot } from "./lib.mjs";

const run = (cmd, env = {}) => {
  console.log(`\n→ ${cmd}`);
  execSync(cmd, { cwd: webRoot, stdio: "inherit", env: { ...process.env, ...env } });
};

try {
  run("npm run check");
  run("node scripts/check-leaks.mjs");
  run("node scripts/check-placeholders.mjs");
  run("node scripts/check-i18n.mjs --strict");
  run("npx next build", { NODE_ENV: "production", ENABLE_KIT: "false" });
  console.log("\n✓ Release build ready.");
} catch {
  console.error("\n✗ Release build stopped: fix the step above.");
  process.exit(1);
}
