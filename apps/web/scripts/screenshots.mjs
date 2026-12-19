// Full-page screenshots of a route at 360/768/1440 × light/dark × LTR/RTL, for owner review.
// Usage: node scripts/screenshots.mjs [route=/] [baseUrl=http://localhost:3100]
// Narrow the set with SHOT_WIDTHS=1440,390 SHOT_THEMES=light SHOT_LOCALES=en.
// Needs a running server (npm run build && npx next start -p 3100). Output: screenshots/<route>/.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const route = process.argv[2] ?? "/";
const base = process.argv[3] ?? "http://localhost:3100";
const slug =
  route === "/"
    ? "home"
    : route
        .split("?")[0]
        .replace(/^\/|\/$/g, "")
        .replaceAll("/", "-");
const outDir = path.resolve("screenshots", slug);
fs.mkdirSync(outDir, { recursive: true });

const list = (name, fallback) => process.env[name]?.split(",").filter(Boolean) ?? fallback;
const widths = list("SHOT_WIDTHS", ["360", "768", "1440"]).map(Number);
const themes = list("SHOT_THEMES", ["light", "dark"]);
const locales = list("SHOT_LOCALES", ["en", "ar"]).map((code) => ({
  code,
  dir: code === "ar" ? "rtl" : "ltr",
}));

const browser = await chromium.launch();
for (const width of widths) {
  for (const theme of themes) {
    for (const { code, dir } of locales) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        reducedMotion: "reduce",
        colorScheme: theme,
      });
      await context.addCookies([{ name: "idrissi-consent", value: "analytics:0", url: base }]);
      await context.addInitScript((t) => {
        sessionStorage.setItem("idrissi-intro", "1");
        localStorage.setItem("idrissi-theme", t);
      }, theme);
      const page = await context.newPage();
      await page.goto(`${base}/${code}${route === "/" ? "" : route}`, { waitUntil: "networkidle" });
      // Photos below the fold are lazy: scroll through once so every one loads.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
        }
        window.scrollTo(0, 0);
        await Promise.all(
          [...document.images].map((img) =>
            img.complete
              ? null
              : new Promise((r) => img.addEventListener("load", r, { once: true })),
          ),
        );
      });
      const file = path.join(outDir, `${width}-${theme}-${dir}.png`);
      await page.screenshot({ path: file, fullPage: true });
      console.log(path.relative(process.cwd(), file));
      await context.close();
    }
  }
}
await browser.close();
