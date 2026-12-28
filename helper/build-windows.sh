#!/bin/bash
# Builds LaunchTab-windows.exe, the file install.ps1 downloads. Needs bun and Go; runs on any system.
set -euo pipefail
cd "$(dirname "$0")/.."

bun run build
rm -rf helper/windows/web LaunchTab-windows.exe
cp -R dist-extension helper/windows/web
(cd helper/windows && CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -trimpath -ldflags "-s -w -H windowsgui" -o ../../LaunchTab-windows.exe .)
echo "Built LaunchTab-windows.exe"
