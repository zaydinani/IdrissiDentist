/**
 * Draws the paper-grain tile (public/brand/grain.webp): warm brown specks with a faint alpha,
 * tiled over the cream page so it reads like printed paper. Our own artwork, no source photo.
 * Deterministic (seeded), so rebuilding gives the same file.
 */
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const SIZE = 160;
const out = fileURLToPath(new URL("../public/brand/grain.webp", import.meta.url));

let seed = 20190101;
const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};

const pixels = Buffer.alloc(SIZE * SIZE * 4);
for (let i = 0; i < SIZE * SIZE; i++) {
  // Soft value noise: most pixels nearly clear, a few slightly darker specks.
  const n = (random() + random() + random()) / 3;
  const alpha = Math.max(0, n - 0.42) * 120;
  pixels[i * 4] = 92;
  pixels[i * 4 + 1] = 70;
  pixels[i * 4 + 2] = 52;
  pixels[i * 4 + 3] = Math.min(255, Math.round(alpha));
}

await sharp(pixels, { raw: { width: SIZE, height: SIZE, channels: 4 } })
  .webp({ quality: 80, alphaQuality: 60 })
  .toFile(out);
console.log(`grain tile written: ${out}`);
