/**
 * Fails when text that must never ship is found: assistant or tool attribution,
 * filler text, example domains, template phone numbers, TODOs without owner + issue.
 * Run on release builds (build:release) and any time with `npm run leaks`.
 */
import path from "node:path";
import { read, rel, report, walk, webRoot } from "./lib.mjs";

const scanDirs = [path.join(webRoot, "src"), path.join(webRoot, "public")];
const files = scanDirs.flatMap((d) =>
  walk(d, (f) => /\.(ts|tsx|js|mjs|json|scss|md|svg|txt|html)$/.test(f)),
);

// Built from parts so this file doesn't flag itself.
const words = (...parts) => new RegExp(parts.join(""), "i");
const RULES = [
  {
    re: words("\b(chat", "gpt|cl", "aude|co", "pilot|gem", "ini|open", "ai|anth", "ropic)\b"),
    why: "assistant/tool name",
  },
  { re: words("generated (by|with) ", "(ai|an? assistant)"), why: "tool attribution" },
  { re: words("lorem", " ipsum"), why: "filler text" },
  { re: words("example\.", "(com|org|net)"), why: "example domain" },
  {
    re: /\+212\s?0{9}|\+2125390{6}|\+212\s?5\s?39\s?00\s?00\s?00|\+2126\s?0{8}/,
    why: "template phone number",
  },
  { re: /\[(Street address|domain)\]/, why: "template address/domain" },
  { re: /TODO(?!\(@[\w-]+, #\d+\))/, why: "TODO without (@owner, #issue)" },
];

const problems = [];
for (const f of files) {
  if (f.includes(`${path.sep}fonts${path.sep}`)) continue;
  read(f)
    .split("\n")
    .forEach((line, i) => {
      for (const { re, why } of RULES)
        if (re.test(line)) problems.push(`${rel(f)}:${i + 1} ${why}`);
    });
}
report("no leaks", problems);
