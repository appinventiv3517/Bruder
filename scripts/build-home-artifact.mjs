// Bundles the home page alone, with the coming soon hero and nothing
// clickable, into one page for a claude.ai artifact.
// Output: artifact-home/dist/{index.html, app.js, app.css, brand/, media/}
//
// Only the media the home page shows is copied: the list is in
// artifact-home/media.json (refresh it with scripts/scan-home-media.mjs,
// which builds with --all-media and records what the page loads).
import { build } from "esbuild";
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(root, "artifact-home/dist");
const allMedia = process.argv.includes("--all-media");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

await build({
  absWorkingDir: root,
  entryPoints: { app: "artifact-home/main.tsx" },
  outdir: out,
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2020", "safari15"],
  jsx: "automatic",
  loader: { ".woff2": "dataurl", ".woff": "dataurl" },
  alias: {
    "next/link": "./artifact-home/shims/next-link.tsx",
    "next/navigation": "./artifact-home/shims/next-navigation.ts",
    "next/image": "./artifact/shims/next-image.tsx",
  },
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_ARTIFACT": '"1"',
  },
  logLevel: "warning",
  logOverride: { "unsupported-directive": "silent" },
});

copyFileSync(resolve(root, "artifact-home/index.html"), resolve(out, "index.html"));
cpSync(resolve(root, "public/brand"), resolve(out, "brand"), { recursive: true });
if (allMedia) {
  for (const dir of ["library", "regions", "films", "coming-soon"]) {
    cpSync(resolve(root, `public/media/${dir}`), resolve(out, `media/${dir}`), { recursive: true });
  }
} else {
  const list = JSON.parse(readFileSync(resolve(root, "artifact-home/media.json"), "utf8"));
  for (const p of list) {
    const rel = p.replace(/^\//, "");
    mkdirSync(dirname(resolve(out, rel)), { recursive: true });
    copyFileSync(resolve(root, "public", rel), resolve(out, rel));
  }
  console.log(`${list.length} media files copied`);
}
console.log("Home artifact built in artifact-home/dist");
