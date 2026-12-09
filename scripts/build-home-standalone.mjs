// Packs the home-only coming soon build into one self-contained HTML file that
// opens from disk with no server: script, styles, fonts, logos, photographs and
// films inlined. Run after scripts/build-home-artifact.mjs.
// Output: artifact-home/standalone/bruder-home-coming-soon.html
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import sharp from "sharp";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "artifact-home/dist");
const outDir = resolve(root, "artifact-home/standalone");
mkdirSync(outDir, { recursive: true });

const b64 = (file) => readFileSync(file).toString("base64");
const MIME = { jpg: "image/jpeg", svg: "image/svg+xml", png: "image/png", webp: "image/webp", mp4: "video/mp4" };

// Every file the bundle asks for by root-relative path. The single file must
// stay under 25 MB so it can be emailed or uploaded, and embedding adds a third,
// so media is re-encoded to fit: photographs as WebP (full-screen heroes at
// 1,920 px, the rest at 1,600 px) and films as two-pass H.264 at 1,280 px.
// Resizing and re-encoding only, no crop or colour change. The hosted
// prototype keeps the full-resolution files.
const tmp = mkdtempSync(resolve(tmpdir(), "bruder-home-standalone-"));
const FULL = /(regions\/|exp10-track|adx-beach-profile|exp4-beach-dusk)/;
// The coming soon photograph is embedded byte for byte: it is already small,
// and it must not be altered beyond the crop and resize the page applies.
const ORIGINAL = /^\/media\/coming-soon\//;
const lighter = async (file, ext, key) => {
  if (ORIGINAL.test(key)) return { data: readFileSync(file), mime: MIME[ext] };
  if (ext === "jpg") {
    const poster = key.startsWith("/media/films/");
    const size = poster ? 1280 : FULL.test(key) ? 1920 : 1600;
    const data = await sharp(file).resize({ width: size, height: size, fit: "inside", withoutEnlargement: true }).webp({ quality: poster ? 60 : 68, effort: 6 }).toBuffer();
    return { data, mime: "image/webp" };
  }
  if (ext === "mp4") {
    const out = resolve(tmp, "clip.mp4");
    const log = resolve(tmp, "pass");
    if (key.startsWith("/media/films/")) {
      const base = ["-y", "-loglevel", "error", "-i", file, "-an", "-vf", "scale='min(1280,iw)':-2", "-c:v", "libx264", "-preset", "veryslow", "-b:v", "1000k", "-passlogfile", log];
      execFileSync("ffmpeg", [...base, "-pass", "1", "-f", "mp4", "/dev/null"]);
      execFileSync("ffmpeg", [...base, "-maxrate", "1800k", "-bufsize", "3600k", "-pass", "2", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]);
    } else {
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", file, "-an", "-c:v", "libx264", "-preset", "veryslow", "-crf", "30", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]);
    }
    return { data: readFileSync(out), mime: MIME.mp4 };
  }
  return { data: readFileSync(file), mime: MIME[ext] };
};
const assets = {};
// Only what the home build copied (artifact-home/media.json), so nothing unused is embedded.
for (const dir of ["brand", "media/library", "media/regions", "media/films", "media/coming-soon"]) {
  if (!existsSync(resolve(dist, dir))) continue;
  for (const f of readdirSync(resolve(dist, dir))) {
    const ext = f.split(".").pop();
    if (!MIME[ext]) continue;
    const key = `/${dir}/${f}`;
    const { data, mime } = await lighter(resolve(dist, dir, f), ext, key);
    assets[key] = `data:${mime};base64,${data.toString("base64")}`;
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

const out = resolve(outDir, "bruder-home-coming-soon.html");
writeFileSync(out, html);
if (Buffer.byteLength(html) >= 25e6) throw new Error(`Standalone file is ${(Buffer.byteLength(html) / 1e6).toFixed(1)} MB, over the 25 MB limit`);
console.log(`Standalone file: ${out} (${(Buffer.byteLength(html) / 1e6).toFixed(1)} MB, ${Object.keys(assets).length} embedded files)`);
