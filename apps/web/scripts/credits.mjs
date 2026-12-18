/**
 * Regenerates CREDITS from assets/credits.json (one entry per image or font).
 * Entry: { "file": "images/team/salma-idrissi", "title": "…", "author": "…",
 *          "source": "Unsplash", "url": "https://…", "licence": "Unsplash Licence" }
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { webRoot } from "./lib.mjs";

const listFile = path.join(webRoot, "assets/credits.json");
const out = path.join(webRoot, "CREDITS");
const entries = existsSync(listFile) ? JSON.parse(readFileSync(listFile, "utf8")) : [];

const header = readFileSync(out, "utf8").split("## Images")[0];
const images = entries.length
  ? entries
      .map((e) => `- ${e.file}: "${e.title}" by ${e.author}, ${e.source} (${e.url}), ${e.licence}`)
      .join("\n")
  : "- None yet. Demo slots show tinted frames until photos are added.";
writeFileSync(out, `${header}## Images\n\n${images}\n`);
console.log(`✓ CREDITS updated (${entries.length} image entries)`);
