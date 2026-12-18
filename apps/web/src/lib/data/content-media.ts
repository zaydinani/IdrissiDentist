import type { Media } from "./schemas";

const SIZES: Record<Media["ratio"], [number, number]> = {
  "4:5": [1440, 1800],
  "3:4": [1440, 1920],
  "1:1": [1440, 1440],
  "16:9": [1920, 1080],
  "4:3": [1440, 1080],
};

/**
 * A page photo slot waiting for a real, licensed photo. Until `npm run images` fills
 * `widths`, Media shows a tinted frame with the alt text; `placeholder: true` keeps
 * build:release failing until the buyer's own photo replaces it.
 */
export function photoSlot(src: string, alt: string, ratio: Media["ratio"]): Media {
  const [width, height] = SIZES[ratio];
  return { src, alt, width, height, ratio, placeholder: true, widths: [] };
}
