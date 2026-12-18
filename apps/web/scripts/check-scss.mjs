/**
 * Enforces the SCSS rules that Stylelint would (Stylelint is not an approved dependency):
 * tokens only, logical properties, transform/opacity animations, no !important/IDs/tags.
 * abstracts/ and base/ are where raw values are allowed to live.
 */
import path from "node:path";
import { read, rel, report, walk, webRoot } from "./lib.mjs";

const src = path.join(webRoot, "src");
const modules = walk(src, (f) => f.endsWith(".module.scss"));
const problems = [];

const PHYSICAL =
  /(^|[\s;{])(margin|padding|border)-(left|right|top|bottom)(-[a-z]+)?\s*:|(^|[\s;{])(left|right|top|bottom)\s*:|(^|[\s;{])(width|height|min-width|max-width|min-height|max-height)\s*:|text-align\s*:\s*(left|right)|float\s*:\s*(left|right)/;
const RAW_COLOR = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;
const RAW_PX = /(?<![\w(.-])\d*\.?\d+px\b/;
const RAW_TIME = /(?<![\w(.-])\d*\.?\d+m?s\b/;
const TRANSITION_PROP = /transition(-property)?\s*:\s*([^;]+);/g;
const ALLOWED_ANIMATED = new Set(["transform", "opacity", "all 0s", "none"]);

for (const file of modules) {
  const text = read(file);
  const name = rel(file);
  const lines = text.split("\n");

  if (!/^@use "abstracts" as \*;/.test(text))
    problems.push(`${name}: must start with @use "abstracts" as *;`);
  if (lines.length > 260) problems.push(`${name}: ${lines.length} lines (keep modules under ~250)`);

  const stack = [];
  lines.forEach((raw, i) => {
    const at = `${name}:${i + 1}`;
    const line = raw.replace(/\/\/.*$/, "");
    if (/!important/.test(line)) problems.push(`${at} no !important`);
    if (/^\s*#[a-zA-Z][\w-]*\s*[{,]/.test(line)) problems.push(`${at} no ID selectors`);
    if (/^\s*(div|span|p|a|ul|li|h[1-6]|button|img|section|svg|input|label)\s*[{,.:\[]/.test(line))
      problems.push(`${at} no bare tag selectors`);
    if (RAW_COLOR.test(line)) problems.push(`${at} raw colour: use color()`);
    if (RAW_PX.test(line.replace(/rem\([^)]*\)/g, "")))
      problems.push(`${at} raw px: use rem()/space()`);
    if (/(transition|animation)/.test(line) && RAW_TIME.test(line))
      problems.push(`${at} raw duration: use duration()`);
    if (PHYSICAL.test(line)) problems.push(`${at} physical property: use logical properties`);
    if (/z-index\s*:\s*-?\d/.test(line)) problems.push(`${at} raw z-index: use z()`);
    for (const m of line.matchAll(TRANSITION_PROP)) {
      const props = m[2].split(",").map((p) => p.trim().split(/\s+/)[0]);
      for (const p of props)
        if (!ALLOWED_ANIMATED.has(p))
          problems.push(`${at} animates "${p}": only transform/opacity`);
    }
    // Nesting depth counts selector blocks only; @media/@include blocks are transparent.
    for (const ch of line.match(/[{}]/g) ?? []) {
      if (ch === "{") {
        stack.push(/^s*@/.test(line) ? "at" : "sel");
        if (stack.filter((b) => b === "sel").length > 3)
          problems.push(`${at} nesting deeper than 3 levels`);
      } else stack.pop();
    }
  });

  // Class names: camelCase.
  for (const m of text.matchAll(/\.([a-zA-Z][\w-]*)\s*[{,:\s]/g)) {
    const cls = m[1];
    if (/^\d/.test(cls) || cls.includes("-") || cls.includes("_"))
      problems.push(`${name}: class ".${cls}" must be camelCase`);
  }
}

report(`SCSS rules (${modules.length} modules)`, [...new Set(problems)]);
