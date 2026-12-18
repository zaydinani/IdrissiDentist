/**
 * Turns originals into the WebP sizes the Media component expects.
 *   assets/originals/<slot>/<name>.(jpg|jpeg|png|webp)  (git-ignored, never shipped)
 *   → public/images/<slot>/<name>-{640,960,1440,1920}.webp, quality 80
 * Sizes larger than the original are skipped (no upscaling). Prints the widths so the
 * matching media entry can list them.
 */
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { rel, walk, webRoot } from "./lib.mjs";

const WIDTHS = [640, 960, 1440, 1920];
const QUALITY = 80;
const srcDir = path.join(webRoot, "assets/originals");
const outDir = path.join(webRoot, "public/images");

if (!existsSync(srcDir)) {
  console.log(`No originals yet. Put photos in ${rel(srcDir)}/<slot>/ and run again.`);
  process.exit(0);
}

const files = walk(srcDir, (f) => /\.(jpe?g|png|webp)$/i.test(f));
for (const file of files) {
  const relative = path.relative(srcDir, file);
  const base = relative.replace(/\.[^.]+$/, "");
  const target = path.join(outDir, path.dirname(relative));
  mkdirSync(target, { recursive: true });
  const meta = await sharp(file).metadata();
  const made = [];
  for (const width of WIDTHS) {
    if (meta.width && width > meta.width) continue;
    const out = path.join(outDir, `${base}-${width}.webp`);
    await sharp(file).rotate().resize({ width }).webp({ quality: QUALITY }).toFile(out);
    made.push(width);
  }
  console.log(
    `✓ ${relative} → widths [${made.join(", ")}] (original ${meta.width}×${meta.height})`,
  );
}
