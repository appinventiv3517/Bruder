// Records which media files the home-only build loads, for every region and
// for desktop and phone widths, and writes the list to artifact-home/media.json.
// Run after: node scripts/build-home-artifact.mjs --all-media
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright"); // preinstalled globally or in the project
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "artifact-home/dist");
const page0 = pathToFileURL(resolve(dist, "index.html")).href;
const base = pathToFileURL(dist).href + "/";
const seen = new Set();
const browser = await chromium.launch();
for (const region of ["au", "eu", "uae", "na", "global"]) {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const ctx = await browser.newContext({ viewport });
    await ctx.addInitScript((r) => localStorage.setItem("bruder-proto-region", r), region);
    const page = await ctx.newPage();
    page.on("request", (q) => {
      const u = q.url();
      if (u.startsWith(base) && u.includes("/media/")) seen.add(decodeURI(u.slice(base.length)));
    });
    await page.goto(page0);
    await page.waitForTimeout(800);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h + 900; y += 300) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(800);
    await ctx.close();
  }
}
await browser.close();
const list = [...seen].map((p) => `/${p}`).sort();
writeFileSync(resolve(root, "artifact-home/media.json"), JSON.stringify(list, null, 2) + "\n");
console.log(list.join("\n"));
