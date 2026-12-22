/**
 * Builds the static clinic map from OpenStreetMap tiles around `address.geo` in
 * brand.config.ts:
 *   assets/originals/map/<z>-<x>-<y>.png   tiles, downloaded once (git-ignored)
 *   → public/images/clinic/map-{640,960,1440}.webp
 *
 * A picture, not a map script: nothing loads from a third party in the visitor's browser,
 * so the map shows before cookie consent. The tiles are recoloured to the brand (warm
 * duotone) and a clay pin marks the door. OpenStreetMap data is ODbL: the attribution is
 * shown next to the map on the page (MapBlock) and listed in CREDITS.
 *
 * Run it again after changing the address: `npm run map` (add `--force` to re-download).
 * The tile servers ask for a real User-Agent, few requests and caching: the script fetches
 * about 40 tiles one by one and keeps them.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { webRoot } from "./lib.mjs";

const ZOOM = 17;
const WIDTH = 1440;
const HEIGHT = 1080;
const OUTPUTS = [640, 960, 1440];
const TILE = 256;
const tileDir = path.join(webRoot, "assets/originals/map");
const outDir = path.join(webRoot, "public/images/clinic");
const force = process.argv.includes("--force");

// Brand tokens (src/styles/abstracts/_tokens.scss): ink text, page cream, clay accent.
const INK = [43, 37, 32];
const CREAM = [251, 246, 239];
const CLAY = "#A64B2E";

const config = readFileSync(path.join(webRoot, "src/brand.config.ts"), "utf8");
const geo = /geo:\s*\{\s*lat:\s*(-?[\d.]+),\s*lng:\s*(-?[\d.]+)/.exec(config);
if (!geo) throw new Error("brand.config.ts: address.geo not found");
const lat = Number(geo[1]);
const lng = Number(geo[2]);

// Web Mercator: the point in world pixels at this zoom.
const scale = TILE * 2 ** ZOOM;
const px = ((lng + 180) / 360) * scale;
const sin = Math.sin((lat * Math.PI) / 180);
const py = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale;

const left = Math.round(px - WIDTH / 2);
const top = Math.round(py - HEIGHT / 2);
const x0 = Math.floor(left / TILE);
const y0 = Math.floor(top / TILE);
const x1 = Math.floor((left + WIDTH - 1) / TILE);
const y1 = Math.floor((top + HEIGHT - 1) / TILE);

mkdirSync(tileDir, { recursive: true });
const tiles = [];
for (let y = y0; y <= y1; y++) {
  for (let x = x0; x <= x1; x++) {
    const file = path.join(tileDir, `${ZOOM}-${x}-${y}.png`);
    if (force || !existsSync(file)) {
      const res = await fetch(`https://tile.openstreetmap.org/${ZOOM}/${x}/${y}.png`, {
        headers: { "User-Agent": "clinic-template-static-map/1.0 (one-off build script)" },
      });
      if (!res.ok) throw new Error(`tile ${ZOOM}/${x}/${y}: HTTP ${res.status}`);
      writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      await new Promise((r) => setTimeout(r, 250));
    }
    tiles.push({ input: file, left: x * TILE - left, top: y * TILE - top });
  }
}

// Stitch onto a canvas the size of the tile block, then cut the exact frame.
const blockW = (x1 - x0 + 1) * TILE;
const blockH = (y1 - y0 + 1) * TILE;
const stitched = await sharp({
  create: { width: blockW, height: blockH, channels: 3, background: "#ffffff" },
})
  .composite(
    tiles.map((t) => ({ ...t, left: t.left - (x0 * TILE - left), top: t.top - (y0 * TILE - top) })),
  )
  .png()
  .toBuffer();
const frame = await sharp(stitched)
  .extract({ left: left - x0 * TILE, top: top - y0 * TILE, width: WIDTH, height: HEIGHT })
  .png()
  .toBuffer();

// Warm recolour from the luminance, so streets stay lighter than blocks and labels keep
// their contrast.
const { data, info } = await sharp(frame)
  .greyscale()
  .normalise({ lower: 1, upper: 99 })
  .raw()
  .toBuffer({ resolveWithObject: true });
const out = Buffer.alloc(info.width * info.height * 3);
// Three stops: ink (labels, icons) → warm sand (blocks, parks) → cream (streets).
const SAND = [222, 210, 196];
const mix = (p, q, k) => p.map((v, c) => v + (q[c] - v) * k);
for (let i = 0; i < info.width * info.height; i++) {
  const t = data[i * info.channels] / 255;
  const rgb = t < 0.6 ? mix(INK, SAND, (t / 0.6) ** 0.7) : mix(SAND, CREAM, (t - 0.6) / 0.4);
  for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.round(rgb[c]);
}

// The pin: a clay drop with a cream dot, tip on the door, and a soft warm shadow.
const pin =
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="150" viewBox="0 0 120 150">
  <defs><filter id="s" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>
  <ellipse cx="60" cy="142" rx="20" ry="6" fill="#6A2E1B" opacity="0.35" filter="url(#s)"/>
  <path d="M60 140 C60 140 22 92 22 60 a38 38 0 0 1 76 0 C98 92 60 140 60 140 Z" fill="${CLAY}" stroke="#FBF6EF" stroke-width="5"/>
  <circle cx="60" cy="60" r="14" fill="#FBF6EF"/>
</svg>`);
const pinned = await sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } })
  .composite([{ input: pin, left: WIDTH / 2 - 60, top: HEIGHT / 2 - 140 }])
  .png()
  .toBuffer();

mkdirSync(outDir, { recursive: true });
for (const w of OUTPUTS) {
  await sharp(pinned)
    .resize(w)
    .webp({ quality: 82 })
    .toFile(path.join(outDir, `map-${w}.webp`));
}
const creditsFile = path.join(webRoot, "assets/credits.json");
const credits = existsSync(creditsFile) ? JSON.parse(readFileSync(creditsFile, "utf8")) : [];
const entry = {
  file: "images/clinic/map",
  title: "Map of central Tangier",
  author: "OpenStreetMap contributors",
  source: "OpenStreetMap",
  url: "https://www.openstreetmap.org/copyright",
  licence: "Open Database License (ODbL), map tiles CC BY-SA 2.0",
};
writeFileSync(
  creditsFile,
  `${JSON.stringify([...credits.filter((e) => e.file !== entry.file), entry], null, 2)}\n`,
);
console.log(`✓ map: ${tiles.length} tiles around ${lat}, ${lng} → map-{${OUTPUTS.join(",")}}.webp`);
