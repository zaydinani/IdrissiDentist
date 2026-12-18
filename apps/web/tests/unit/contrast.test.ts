import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/** Reads palettes straight from the SCSS tokens so this test can't drift from the source. */
function palette(name: string): Record<string, string> {
  const scss = readFileSync(
    path.resolve(__dirname, "../../src/styles/abstracts/_tokens.scss"),
    "utf8",
  );
  const block = new RegExp(`\\$palette-${name}: \\(([\\s\\S]*?)\\n\\);`).exec(scss)?.[1] ?? "";
  return Object.fromEntries(
    [...block.matchAll(/(\w+): (#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]!]),
  );
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT_PAIRS: [string, string][] = [
  ["text", "page"],
  ["text", "surface"],
  ["text", "surfaceSoft"],
  ["textMuted", "page"],
  ["textMuted", "surface"],
  ["accent", "page"],
  ["onAccent", "accent"],
  ["onAccent", "accentHover"],
  ["sageDeep", "page"],
  ["statusFreeFg", "statusFreeBg"],
  ["statusPendingFg", "statusPendingBg"],
  ["statusConfirmedFg", "statusConfirmedBg"],
  ["statusCancelledFg", "statusCancelledBg"],
  ["statusDoneFg", "statusDoneBg"],
  ["danger", "page"],
];

describe.each(["light", "dark"])("%s theme contrast (WCAG AA 4.5:1)", (theme) => {
  const p = palette(theme);
  it.each(TEXT_PAIRS)("%s on %s", (fg, bg) => {
    expect(p[fg], `${fg} missing`).toBeDefined();
    expect(p[bg], `${bg} missing`).toBeDefined();
    expect(ratio(p[fg]!, p[bg]!)).toBeGreaterThanOrEqual(4.5);
  });
});

describe.each(["ink", "clay", "sage", "sand"])("%s scheme contrast", (scheme) => {
  const p = palette(scheme);
  it.each([
    ["text", "page"],
    ["textMuted", "page"],
    ["accent", "page"],
    ["onAccent", "accent"],
  ])("%s on %s", (fg, bg) => {
    expect(ratio(p[fg]!, p[bg]!)).toBeGreaterThanOrEqual(4.5);
  });
});
