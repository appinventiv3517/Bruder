#!/usr/bin/env bash
# Import client brand assets into the prototype.
#
# Usage:
#   npm run import-assets -- <brand-guidelines.pdf> <lOGO.zip>
#
# What it does:
#   1. Unzips lOGO.zip into source-assets/ (git-ignored) and converts the two
#      main wordmarks from "Working Files/New Logo/" to SVG with pdftocairo.
#      .ai files saved with PDF compatibility convert directly.
#   2. Removes ONLY the full-artboard #231F20 backdrop rectangle from the
#      dark-background wordmark. The mark itself is never edited or recoloured.
#   3. Extracts every embedded photograph from the brand guide with pdfimages
#      into public/images/guide/ for manual selection.
#
# Afterwards: open the extracted files, choose the approved shots, and set the
# paths in lib/assets.ts (LOGO.onDark, LOGO.onLight and the IMAGES slots).
# Check the logo SVGs visually against the originals before committing.
set -euo pipefail

GUIDE="${1:?Path to the brand guidelines PDF}"
ZIP="${2:?Path to lOGO.zip}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/source-assets"
OUT_BRAND="$ROOT/public/brand"
OUT_IMG="$ROOT/public/images/guide"
mkdir -p "$SRC" "$OUT_BRAND" "$OUT_IMG"

unzip -oq "$ZIP" -d "$SRC/logo"
LOGO_DIR="$(find "$SRC/logo" -type d -path '*Working Files/New Logo' | head -n1)"
[ -n "$LOGO_DIR" ] || { echo "Could not find 'Working Files/New Logo' in the zip" >&2; exit 1; }

LIGHT="$(find "$LOGO_DIR" -maxdepth 1 -iname 'BruderRV_NewLogo_Light Background.ai' | head -n1)"
DARK="$(find "$LOGO_DIR" -maxdepth 1 -iname 'BruderRV_Logo_DarkBackground.ai' | head -n1)"

pdftocairo -svg "$LIGHT" "$OUT_BRAND/bruder-wordmark-on-light.svg"
pdftocairo -svg "$DARK" "$SRC/bruder-wordmark-on-dark.raw.svg"

# Drop the first filled path whose colour is the #231F20 backdrop.
# pdftocairo writes it as rgb(13.7..%,12.1..%,12.5..%).
python3 -I - "$SRC/bruder-wordmark-on-dark.raw.svg" "$OUT_BRAND/bruder-wordmark-on-dark.svg" <<'PY'
import re, sys
src, dst = sys.argv[1], sys.argv[2]
svg = open(src, encoding="utf-8").read()
pattern = re.compile(r'<path[^>]*fill="rgb\(13\.[0-9]+%,\s*12\.[0-9]+%,\s*12\.[0-9]+%\)"[^>]*/>')
new, n = pattern.subn("", svg, count=1)
if n != 1:
    sys.exit("Backdrop rectangle not found; inspect the SVG by hand.")
open(dst, "w", encoding="utf-8").write(new)
print("Removed the backdrop rectangle from the dark-background wordmark.")
PY

pdfimages -png "$GUIDE" "$OUT_IMG/guide"
echo "Logos: $OUT_BRAND"
echo "Guide images: $OUT_IMG ($(ls "$OUT_IMG" | wc -l) files). Select the approved shots and update lib/assets.ts."
