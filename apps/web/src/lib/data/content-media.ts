import { MEDIA_WIDTHS } from "./media-widths";
import type { Media } from "./schemas";

const SIZES: Record<Media["ratio"], [number, number]> = {
  "4:5": [1440, 1800],
  "3:4": [1440, 1920],
  "1:1": [1440, 1440],
  "16:9": [1920, 1080],
  "4:3": [1440, 1080],
};

/**
 * A demo photo slot. `npm run images` writes the sizes it made into media-widths.ts; with
 * none yet, Media shows a tinted frame with the alt text. Always `placeholder: true`: the
 * demo photos are stock, so build:release fails until the buyer's own photos replace them.
 */
export function photoSlot(src: string, alt: string, ratio: Media["ratio"]): Media {
  const [width, height] = SIZES[ratio];
  const widths = (MEDIA_WIDTHS[src] ?? []) as Media["widths"];
  return { src, alt, width, height, ratio, placeholder: true, widths: [...widths] };
}

/**
 * The static clinic map, built from OpenStreetMap by `npm run map` around `address.geo`.
 * Not a placeholder: it follows the address in brand.config.ts, so re-running the script
 * after changing the address is enough.
 */
export function mapImage(alt: string): Media {
  return {
    src: "/images/clinic/map",
    alt,
    width: 1440,
    height: 1080,
    ratio: "4:3",
    placeholder: false,
    widths: [640, 960, 1440],
  };
}
