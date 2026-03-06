#!/usr/bin/env bash
# Build macOS app icon (.icns) from assets/icons/image-transparent.png
# Requires: macOS (sips, iconutil) + ImageMagick (magick)

set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ICONSET="${SCRIPT_DIR}/icon.iconset"
RAW_SRC="${SCRIPT_DIR}/image-transparent.png"
SQUARE_SRC="${SCRIPT_DIR}/goobar-app-icon-1024.png"
OUT="${SCRIPT_DIR}/../icon.icns"

if [[ ! -f "$RAW_SRC" ]]; then
  echo "Missing source: $RAW_SRC"
  exit 1
fi

if ! command -v magick >/dev/null 2>&1; then
  echo "Missing dependency: magick"
  exit 1
fi

mkdir -p "$ICONSET"

magick "$RAW_SRC" \
  -background none \
  -gravity center \
  -resize 1024x1024 \
  -extent 1024x1024 \
  "$SQUARE_SRC"

for size in 16 32 128 256 512; do
  dbl=$(( size * 2 ))
  sips -z $size $size "$SQUARE_SRC" --out "${ICONSET}/icon_${size}x${size}.png"
  sips -z $dbl $dbl "$SQUARE_SRC" --out "${ICONSET}/icon_${size}x${size}@2x.png"
done
cp "$SQUARE_SRC" "${ICONSET}/icon_512x512@2x.png"

iconutil -c icns "$ICONSET" -o "$OUT"
rm -rf "$ICONSET"

echo "Generated square source: $SQUARE_SRC"
echo "Created: $OUT"
