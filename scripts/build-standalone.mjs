// Packs the artifact build into one self-contained HTML file that opens from
// disk with no server: script, styles, fonts, logos, photographs and films inlined.
// Run after build:artifact. Output: artifact/standalone/bruder-rv-prototype.html
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import sharp from "sharp";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "artifact/dist");
const outDir = resolve(root, "artifact/standalone");
mkdirSync(outDir, { recursive: true });

const b64 = (file) => readFileSync(file).toString("base64");
const MIME = { jpg: "image/jpeg", svg: "image/svg+xml", png: "image/png", webp: "image/webp", mp4: "video/mp4" };

// Every file the bundle asks for by root-relative path. The single file must
// stay under 32 MB, so this offline copy carries lighter media than the hosted
// prototype: photographs at 1,600 px and films at 960 px. Resizing and
// re-encoding only, no crop or colour change.
const tmp = mkdtempSync(resolve(tmpdir(), "bruder-standalone-"));
const lighter = async (file, ext) => {
  if (ext === "jpg") return sharp(file).resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 70, mozjpeg: true }).toBuffer();
  if (ext === "mp4") {
    const out = resolve(tmp, "clip.mp4");
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", file, "-an", "-vf", "scale='min(960,iw)':-2", "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]);
    return readFileSync(out);
  }
  return readFileSync(file);
};
const assets = {};
for (const dir of ["brand", "media/library", "media/regions", "media/films"]) {
  for (const f of readdirSync(resolve(dist, dir))) {
    const ext = f.split(".").pop();
    if (!MIME[ext]) continue;
    const data = await lighter(resolve(dist, dir, f), ext);
    assets[`/${dir}/${f}`] = `data:${MIME[ext]};base64,${data.toString("base64")}`;
  }
}

// The two brand typefaces, latin subset, so the file needs no network.
const fs = resolve(root, "node_modules/@fontsource");
const face = (family, weight, file) =>
  `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${b64(resolve(fs, file))}) format("woff2")}`;
const fonts = [
  face("Jost", 300, "jost/files/jost-latin-300-normal.woff2"),
  face("Jost", 400, "jost/files/jost-latin-400-normal.woff2"),
  face("Jost", 500, "jost/files/jost-latin-500-normal.woff2"),
  face("Tenor Sans", 400, "tenor-sans/files/tenor-sans-latin-400-normal.woff2"),
].join("\n");

// Inline content must not close its own tag early.
const safeScript = (s) => s.replace(/<\/script/gi, "<\\/script");
const safeStyle = (s) => s.replace(/<\/style/gi, "<\\/style");

const html = readFileSync(resolve(dist, "index.html"), "utf8")
  .replace(/\s*<link rel="preconnect"[^>]*>/g, "")
  .replace(/\s*<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, "")
  .replace(/<link rel="stylesheet" href="app\.css" \/>/, () => `<style>\n${fonts}\n${safeStyle(readFileSync(resolve(dist, "app.css"), "utf8"))}\n</style>`)
  .replace(
    /<script src="app\.js"><\/script>/,
    () =>
      `<script>window.__BRUDER_ASSETS=${JSON.stringify(assets)};</script>\n    <script>${safeScript(readFileSync(resolve(dist, "app.js"), "utf8"))}</script>`,
  );

const out = resolve(outDir, "bruder-rv-prototype.html");
writeFileSync(out, html);
console.log(`Standalone file: ${out} (${(html.length / 1048576).toFixed(1)} MB, ${Object.keys(assets).length} embedded files)`);
