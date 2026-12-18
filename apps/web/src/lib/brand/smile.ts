/**
 * The smile line: one hand-drawn curve, one shape, one colour, everywhere.
 * Never redraw or vary it; reuse these constants (also mirrored in public/brand/smile-line.svg).
 */
export const SMILE_VIEWBOX = { width: 200, height: 24 } as const;

/** Slightly uneven, as if drawn in one pen stroke. */
export const SMILE_PATH =
  "M3 7.5C24 13.6 47 18.4 74 20.1C104 22 137 18.6 163 12.4C176 9.4 187 6.1 197 3.2";

/** Area under the curve, for section edges (hero bottom, footer top). */
export const SMILE_EDGE_AREA = `${SMILE_PATH}V24H3Z`;

export const SMILE_STROKE_WIDTH = 3.4;
