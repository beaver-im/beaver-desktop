#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
RELEASE="$ROOT/release"
OUTPUT="$ROOT/output"

mkdir -p "$OUTPUT"

shopt -s nullglob
dmgs=("$RELEASE"/beaver-*-mac-*.dmg)
if [ ${#dmgs[@]} -eq 0 ]; then
  echo "未找到 DMG，请先执行: pnpm run package:mac" >&2
  exit 1
fi

mv "${dmgs[@]}" "$OUTPUT/"

rm -rf \
  "$RELEASE/mac" \
  "$RELEASE/mac-arm64" \
  "$RELEASE/mac-universal" \
  "$RELEASE/mac-universal-x64-temp" \
  "$RELEASE/mac-universal-arm64-temp" \
  "$RELEASE/.icon-icns"
rm -f "$RELEASE"/*.blockmap "$RELEASE/latest-mac.yml" "$RELEASE/builder-debug.yml" "$RELEASE/builder-effective-config.yaml"

echo "安装包已输出到 output/:"
ls -1 "$OUTPUT"/beaver-*-mac-*.dmg