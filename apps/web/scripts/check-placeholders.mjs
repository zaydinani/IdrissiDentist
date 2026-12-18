/**
 * Lists everything still marked `placeholder: true` (people photos, testimonials,
 * before/after cases, template contact details). build:release fails while any remain:
 * no fake reviews or stock "patients" ship to a real clinic.
 */
import path from "node:path";
import { read, rel, report, walk, webRoot } from "./lib.mjs";

const files = walk(
  path.join(webRoot, "src"),
  (f) => /\.(ts|tsx|json)$/.test(f) && !f.includes(`${path.sep}schemas${path.sep}`),
);
const problems = [];
for (const f of files) {
  const lines = read(f).split("\n");
  lines.forEach((line, i) => {
    if (/placeholder:\s*true/.test(line) && !/^\s*(\/\/|\*)/.test(line))
      problems.push(`${rel(f)}:${i + 1}`);
  });
}
report("placeholders replaced", problems);
