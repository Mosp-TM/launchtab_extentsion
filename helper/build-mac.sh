#!/bin/bash
# Builds launchtab-mac.zip, the file install.sh downloads. Needs bun and Xcode tools.
# "helper/build-mac.sh local" is for tests: it signs in at a server on this computer.
set -euo pipefail
cd "$(dirname "$0")/.."

SWIFT_FLAGS=()
if [ "${1:-}" = "local" ]; then
  export VITE_ABABILX_SITE="http://localhost:7899"
  SWIFT_FLAGS=(-D LOCAL_API)
fi

bun run build
rm -rf dist-mac launchtab-mac.zip
mkdir -p dist-mac
cp -R dist-extension dist-mac/web
for arch in arm64 x86_64; do
  swiftc -O ${SWIFT_FLAGS[@]+"${SWIFT_FLAGS[@]}"} -target "$arch-apple-macos13.0" helper/mac/*.swift \
    -Xlinker -sectcreate -Xlinker __TEXT -Xlinker __info_plist -Xlinker helper/mac/Info.plist \
    -o "dist-mac/LaunchTab-$arch" &
done
wait
lipo -create dist-mac/LaunchTab-* -output dist-mac/LaunchTab
rm dist-mac/LaunchTab-*
codesign --force --sign - --identifier com.mosp.launchtab dist-mac/LaunchTab
(cd dist-mac && zip -qr ../launchtab-mac.zip .)
echo "Built launchtab-mac.zip"
