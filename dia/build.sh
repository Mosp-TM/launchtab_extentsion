#!/bin/bash
# Builds launchtab-dia.zip, the file install.sh downloads. Needs bun and Xcode tools.
# "dia/build.sh local" is for tests: it signs in at a server on this computer.
set -euo pipefail
cd "$(dirname "$0")/.."

SWIFT_FLAGS=()
if [ "${1:-}" = "local" ]; then
  export VITE_ABABILX_SITE="http://localhost:7899"
  SWIFT_FLAGS=(-D LOCAL_API)
fi

bun run build
rm -rf dist-dia launchtab-dia.zip
mkdir -p dist-dia
cp -R dist-extension dist-dia/web
swiftc -O ${SWIFT_FLAGS[@]+"${SWIFT_FLAGS[@]}"} -target arm64-apple-macos14.0 dia/helper/*.swift -o dist-dia/launchtab-dia
(cd dist-dia && zip -qr ../launchtab-dia.zip .)
echo "Built launchtab-dia.zip"
