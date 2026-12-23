/**
 * Builds every demo photo from assets/images.json (committed) and the originals
 * (git-ignored, never shipped):
 *   assets/originals/pexels/<id>.jpg     downloaded source photos
 *   assets/originals/cutout/<id>.png     the same photo with its background removed (hero)
 *   → public/images/<out>-{640,960,1440,1920}.webp
 *   → src/lib/data/media-widths.ts       widths per image, read by photoSlot()
 *   → assets/credits.json                one credit per output, then `npm run credits`
 *
 * Every photo gets the same steps so three different shoots read as one:
 *   1. retouch: paints over third-party logos (boxes in images.json) from the fabric around;
 *   2. crop to the slot's ratio around a focus point, optional zoom and mirror;
 *   3. the warm grade (warmer white balance, soft contrast, cream in the shadows,
 *      slightly less saturation).
 * Sizes larger than the crop are skipped (no upscaling).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { rel, webRoot } from "./lib.mjs";

const WIDTHS = [640, 960, 1440, 1920];
const QUALITY = 80;
const RATIOS = { "4:5": 4 / 5, "3:4": 3 / 4, "1:1": 1, "16:9": 16 / 9, "4:3": 4 / 3 };
const manifestFile = path.join(webRoot, "assets/images.json");
const originals = path.join(webRoot, "assets/originals");
const outDir = path.join(webRoot, "public/images");
const widthsFile = path.join(webRoot, "src/lib/data/media-widths.ts");
const creditsFile = path.join(webRoot, "assets/credits.json");

const manifest = JSON.parse(readFileSync(manifestFile, "utf8"));
const only = process.argv[2];

/**
 * Paints over each box like a healing brush: on a quarter-size copy the box is filled by
 * smooth diffusion from the cloth around it (no streaks from single edge pixels), then
 * scaled back up with a little seeded grain and blended in over a soft 10px edge.
 */
async function retouch(input, boxes) {
  const { data, info } = await sharp(input).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const S = 4;
  const lw = Math.ceil(width / S);
  const lh = Math.ceil(height / S);
  const small = new Float32Array(
    await sharp(input).resize(lw, lh, { fit: "fill" }).removeAlpha().raw().toBuffer(),
  );
  const at = (x, y) => (y * width + x) * channels;
  const FEATHER = 10;
  for (const [bx, by, bw, bh] of boxes) {
    // Low-res box, one cell of margin so the fill starts from clean cloth.
    const lx0 = Math.floor(bx / S) - 1;
    const ly0 = Math.floor(by / S) - 1;
    const lx1 = Math.ceil((bx + bw) / S) + 1;
    const ly1 = Math.ceil((by + bh) / S) + 1;
    for (let it = 0; it < 1500; it++) {
      for (let y = ly0; y < ly1; y++) {
        for (let x = lx0; x < lx1; x++) {
          for (let c = 0; c < 3; c++) {
            const i = (y * lw + x) * 3 + c;
            small[i] = (small[i - 3] + small[i + 3] + small[i - lw * 3] + small[i + lw * 3]) / 4;
          }
        }
      }
    }
    const x0 = bx - FEATHER;
    const y0 = by - FEATHER;
    const x1 = bx + bw + FEATHER;
    const y1 = by + bh + FEATHER;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const edge = Math.min(x - x0, x1 - 1 - x, y - y0, y1 - 1 - y);
        const mix = Math.min(1, (edge + 1) / FEATHER);
        // Bilinear sample of the filled low-res copy.
        const fx = x / S - 0.5;
        const fy = y / S - 0.5;
        const sx = Math.floor(fx);
        const sy = Math.floor(fy);
        const tx = fx - sx;
        const ty = fy - sy;
        const hash = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
        const grain = (hash - 0.5) * 4;
        for (let c = 0; c < 3; c++) {
          const v = (xx, yy) => small[(yy * lw + xx) * 3 + c];
          const fill =
            v(sx, sy) * (1 - tx) * (1 - ty) +
            v(sx + 1, sy) * tx * (1 - ty) +
            v(sx, sy + 1) * (1 - tx) * ty +
            v(sx + 1, sy + 1) * tx * ty +
            grain;
          const i = at(x, y) + c;
          data[i] = Math.round(data[i] * (1 - mix) + fill * mix);
        }
      }
    }
  }
  return sharp(data, { raw: { width, height, channels } });
}

/** The largest box of the slot's ratio, scaled by zoom, centred on focus, kept in frame. */
function cropBox(w, h, ratio, [fx, fy], zoom = 1) {
  let cw = w;
  let ch = Math.round(w / ratio);
  if (ch > h) {
    ch = h;
    cw = Math.round(h * ratio);
  }
  cw = Math.round(cw * zoom);
  ch = Math.round(ch * zoom);
  const left = Math.min(Math.max(0, Math.round(fx * w - cw / 2)), w - cw);
  const top = Math.min(Math.max(0, Math.round(fy * h - ch / 2)), h - ch);
  return { left, top, width: cw, height: ch };
}

const grade = (img) =>
  img
    .recomb([
      [1.04, 0, 0],
      [0, 1.0, 0],
      [0, 0, 0.95],
    ])
    .modulate({ saturation: 0.94 })
    // Soft contrast: highlights eased, blacks lifted toward the page cream (#FBF6EF).
    .linear([0.94, 0.94, 0.94], [15, 14.8, 14.3]);

/**
 * Cut-outs: soften the mask edge by a pixel and pull it in slightly, then take the studio
 * wall colour out of the half-transparent edge pixels (hair) so no grey halo shows on the
 * dark hero band.
 */
const WALL_NEAR = 24;

async function softAlpha(img) {
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const alpha = await sharp(data, { raw: info })
    .extractChannel(3)
    .blur(1.2)
    .linear(1.3, -0.3 * 255)
    .raw()
    .toBuffer();
  // The wall: average colour where the mask is empty.
  const wall = [0, 0, 0];
  let n = 0;
  for (let i = 0; i < width * height; i++) {
    if (alpha[i] > 8) continue;
    for (let c = 0; c < 3; c++) wall[c] += data[i * 4 + c];
    n++;
  }
  for (let c = 0; c < 3; c++) wall[c] = n ? wall[c] / n : 0;
  // The model sometimes leaves holes inside the figure (forehead shine, teeth). Background is
  // only what connects to the image border; every enclosed gap is part of her and opaque.
  // Thin channels in the mask (a shine on the forehead touching the hairline) would let the
  // fill leak inside, so the fill runs on a slightly closed copy of the mask.
  const blurred = await sharp(alpha, { raw: { width, height, channels: 1 } })
    .blur(6)
    .extractChannel(0)
    .raw()
    .toBuffer();
  const closed = blurred.map((v) => (v > 40 ? 1 : 0));
  const outside = new Uint8Array(width * height);
  const stack = [];
  for (let x = 0; x < width; x++) stack.push(x, (height - 1) * width + x);
  for (let y = 0; y < height; y++) stack.push(y * width, y * width + width - 1);
  while (stack.length) {
    const p = stack.pop();
    if (outside[p] || closed[p]) continue;
    outside[p] = 1;
    const x = p % width;
    if (x > 0) stack.push(p - 1);
    if (x < width - 1) stack.push(p + 1);
    if (p >= width) stack.push(p - width);
    if (p < width * (height - 1)) stack.push(p + width);
  }
  const filled = Buffer.from(outside.map((o) => (o ? 0 : 255)));
  const zone = await sharp(filled, { raw: { width, height, channels: 1 } })
    .blur(8)
    .extractChannel(0)
    .raw()
    .toBuffer();
  const out = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    // Inside the figure and away from its outline, partial alpha is a model slip: opaque.
    const d = Math.hypot(
      data[i * 4] - wall[0],
      data[i * 4 + 1] - wall[1],
      data[i * 4 + 2] - wall[2],
    );
    // Wall seen through the hair stays see-through, wherever it is; skin, even a shine, is
    // warmer than the wall and stays opaque.
    if (!outside[i] && zone[i] >= 250 && d >= WALL_NEAR) alpha[i] = 255;
    else if (alpha[i] > 0 && d < 60) alpha[i] = Math.round(alpha[i] * (d / 60) ** 2);
    const a = alpha[i] / 255;
    for (let c = 0; c < 3; c++) {
      const v = data[i * 4 + c];
      // Composite model C = aF + (1 - a)B, solved for the foreground F.
      const f = a > 0.02 && a < 0.98 ? (v - (1 - a) * wall[c]) / Math.max(a, 0.25) : v;
      out[i * 4 + c] = Math.max(0, Math.min(255, Math.round(f)));
    }
    out[i * 4 + 3] = alpha[i];
  }
  return sharp(out, { raw: { width, height, channels: 4 } });
}

const widthsByImage = {};
const credits = [];
for (const item of manifest.images) {
  const source = manifest.sources[item.source];
  if (!source) throw new Error(`${item.out}: unknown source ${item.source}`);
  const input = item.cutout
    ? path.join(originals, "cutout", `${item.source}.png`)
    : path.join(originals, "pexels", `${item.source}.jpg`);
  credits.push({
    file: `images/${item.out}`,
    title: source.title,
    author: source.author,
    source: source.site ?? "Pexels",
    url: source.url,
    licence: source.licence ?? "Pexels License",
  });
  if (only && !item.out.includes(only)) continue;
  if (!existsSync(input)) {
    console.log(`… ${item.out}: missing ${rel(input)}, skipped`);
    continue;
  }

  let img = sharp(await sharp(input).rotate().toBuffer());
  const boxes = manifest.retouch[item.source];
  if (boxes) {
    const alphaKept = item.cutout ? await sharp(input).extractChannel(3).toBuffer() : null;
    img = await retouch(await img.removeAlpha().png().toBuffer(), boxes);
    if (alphaKept) img = img.joinChannel(alphaKept);
    img = sharp(await img.png().toBuffer());
  }
  const meta = await img.metadata();
  const box = cropBox(meta.width, meta.height, RATIOS[item.ratio], item.focus, item.zoom);
  img = img.extract(box);
  if (item.flip) img = img.flop();
  if (item.cutout) img = await softAlpha(sharp(await img.png().toBuffer()));
  let graded;
  if (item.cutout) {
    // Grade the colour only; the mask passes through untouched.
    const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
    const size = { raw: { width: info.width, height: info.height, channels: 1 } };
    const alpha = await sharp(data, { raw: info }).extractChannel(3).raw().toBuffer();
    // Green spill from an outdoor background: no green may outweigh both red and blue.
    if (item.despill)
      for (let i = 0; i < data.length; i += 4)
        data[i + 1] = Math.min(data[i + 1], Math.max(data[i], data[i + 2]));
    const rgb = await grade(sharp(data, { raw: info }).removeAlpha())
      .raw()
      .toBuffer();
    graded = await sharp(rgb, { raw: { width: info.width, height: info.height, channels: 3 } })
      .joinChannel(alpha, size)
      .png()
      .toBuffer();
    // A portrait slot needs a plain wall behind the cut-out, not transparency.
    if (item.backdrop)
      graded = await sharp(graded).flatten({ background: item.backdrop }).png().toBuffer();
  } else {
    graded = await grade(img).png().toBuffer();
  }

  const target = path.join(outDir, path.dirname(item.out));
  mkdirSync(target, { recursive: true });
  const made = [];
  for (const width of WIDTHS) {
    if (width > box.width) continue;
    await sharp(graded)
      .resize({ width })
      .webp({ quality: QUALITY, alphaQuality: 90 })
      .toFile(path.join(outDir, `${item.out}-${width}.webp`));
    made.push(width);
  }
  widthsByImage[`/images/${item.out}`] = made;
  console.log(
    `✓ ${item.out} ← ${item.source} [${made.join(", ")}] crop ${box.width}×${box.height}`,
  );
}

if (!only) {
  const lines = Object.entries(widthsByImage)
    .map(([src, w]) => `  "${src}": [${w.join(", ")}],`)
    .join("\n");
  writeFileSync(
    widthsFile,
    `// Generated by scripts/optimize-images.mjs from assets/images.json. Do not edit.\n` +
      `export const MEDIA_WIDTHS: Readonly<Record<string, readonly number[]>> = {\n${lines}\n};\n`,
  );
  // Keep credits this script does not make (the OpenStreetMap map from build-map.mjs).
  const others = existsSync(creditsFile)
    ? JSON.parse(readFileSync(creditsFile, "utf8")).filter(
        (e) => !manifest.images.some((item) => e.file === `images/${item.out}`),
      )
    : [];
  writeFileSync(creditsFile, `${JSON.stringify([...credits, ...others], null, 2)}\n`);
  console.log(`✓ ${rel(widthsFile)} and ${rel(creditsFile)} written`);
}
