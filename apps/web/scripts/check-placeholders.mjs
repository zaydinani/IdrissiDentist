/**
 * Lists everything still marked as placeholder content. build:release fails while any remain:
 * no fake reviews, stock "patients" or invented legal details ship to a real clinic.
 *
 * Three markers count:
 *  - `placeholder: true` on data (people photos, testimonials, before/after, contact details);
 *  - `photoSlot(` in page copy (photo areas still waiting for a real picture);
 *  - `[Bracketed text]` inside strings in content/ (address, registration numbers, CNDP
 *    number, on-call dentist, retention periods… the buyer must fill these in).
 */
import path from "node:path";
import { read, rel, report, walk, webRoot } from "./lib.mjs";

const src = path.join(webRoot, "src");
const contentDir = `${path.sep}content${path.sep}`;
const files = walk(
  src,
  (f) => /\.(ts|tsx|json)$/.test(f) && !f.includes(`${path.sep}schemas${path.sep}`),
);

// "[Street address]", "[X] years", "[15] min": an opening bracket followed by a letter or digit
// inside a string. Type indexes like PagesContent["care"] start with a quote, so they never match.
const BRACKETED = /["'`][^"'`]*\[[\p{L}\p{N}][^\]"'`]*\][^"'`]*["'`]/u;
const isComment = (line) => /^\s*(\/\/|\*)/.test(line);

const problems = [];
for (const f of files) {
  const inContent = f.includes(contentDir);
  read(f)
    .split("\n")
    .forEach((line, i) => {
      if (isComment(line)) return;
      const where = `${rel(f)}:${i + 1}`;
      if (/placeholder:\s*true/.test(line)) problems.push(where);
      else if (inContent && /\bphotoSlot\(/.test(line) && !/^import/.test(line.trim()))
        problems.push(`${where} (photo)`);
      else if (inContent && BRACKETED.test(line)) problems.push(`${where} (bracketed text)`);
    });
}
report("placeholders replaced", problems);
