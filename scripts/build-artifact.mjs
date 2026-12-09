// Bundles the prototype into a single hash-routed page for a claude.ai artifact.
// Output: artifact/dist/{index.html, app.js, app.css}
import { build } from "esbuild";
import { copyFileSync, cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(root, "artifact/dist");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

await build({
  absWorkingDir: root,
  entryPoints: { app: "artifact/main.tsx" },
  outdir: out,
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2020", "safari15"],
  jsx: "automatic",
  loader: { ".woff2": "dataurl", ".woff": "dataurl" },
  alias: {
    "next/link": "./artifact/shims/next-link.tsx",
    "next/navigation": "./artifact/shims/next-navigation.ts",
    "next/image": "./artifact/shims/next-image.tsx",
  },
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_ARTIFACT": '"1"',
  },
  logLevel: "warning",
  logOverride: { "unsupported-directive": "silent" },
});

copyFileSync(resolve(root, "artifact/index.html"), resolve(out, "index.html"));
cpSync(resolve(root, "public/brand"), resolve(out, "brand"), { recursive: true });
cpSync(resolve(root, "public/images/guide"), resolve(out, "images/guide"), { recursive: true });
cpSync(resolve(root, "public/media/regions"), resolve(out, "media/regions"), { recursive: true });
console.log("Artifact built in artifact/dist");
