#!/bin/bash
# Makes Cmd+T open LaunchTab in Dia, Chrome, Edge, Brave, Vivaldi and Chromium on a Mac.
# No admin password needed.
# Install:   curl -fsSL https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/install.sh | bash
# Uninstall: curl -fsSL https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/install.sh | bash -s uninstall
# Local zip: bash install.sh ./launchtab-mac.zip
set -euo pipefail

# The first version was for Dia only. Its names stay, so an update replaces it.
LABEL="com.mosp.launchtab-dia"
ZIP_URL="https://github.com/Mosp-TM/launchtab_extentsion/releases/latest/download/launchtab-mac.zip"
APP_DIR="$HOME/Library/Application Support/LaunchTabDia"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
SERVICE="gui/$(id -u)/$LABEL"

fail() { echo "LaunchTab: $1" >&2; exit 1; }

BROWSERS=("Dia" "Google Chrome" "Microsoft Edge" "Brave Browser" "Vivaldi" "Chromium")
FOUND=""
find_browsers() {
  local name
  for name in "${BROWSERS[@]}"; do
    if [ -d "/Applications/$name.app" ] || [ -d "$HOME/Applications/$name.app" ]; then
      FOUND="${FOUND:+$FOUND, }$name"
    fi
  done
}

stop_helper() {
  launchctl bootout "$SERVICE" 2>/dev/null || true
  for _ in {1..20}; do
    launchctl print "$SERVICE" >/dev/null 2>&1 || return 0
    sleep 0.25
  done
}

uninstall() {
  stop_helper
  rm -f "$PLIST"
  rm -rf "$APP_DIR"
  echo "LaunchTab removed. Cmd+T is back to normal."
}

write_plist() {
  mkdir -p "$(dirname "$PLIST")"
  cat > "$PLIST" <<XML
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$LABEL</string>
<key>ProgramArguments</key><array><string>$APP_DIR/LaunchTab</string></array>
<key>RunAtLoad</key><true/>
<key>KeepAlive</key><true/>
<key>LimitLoadToSessionType</key><string>Aqua</string>
</dict></plist>
XML
}

install() {
  [ "$(uname -s)" = "Darwin" ] || fail "this works on macOS only."
  find_browsers
  [ -n "$FOUND" ] || fail "none of these browsers is installed: ${BROWSERS[*]}."

  WORK=$(mktemp -d)
  trap 'rm -rf "$WORK"' EXIT
  if [ -n "${1:-}" ]; then
    cp "$1" "$WORK/launchtab.zip"
  else
    curl -fsSL "$ZIP_URL" -o "$WORK/launchtab.zip" || fail "download failed."
  fi
  unzip -q "$WORK/launchtab.zip" -d "$WORK/app"
  [ -x "$WORK/app/LaunchTab" ] && [ -f "$WORK/app/web/newtab.html" ] || fail "the download is broken."

  stop_helper
  rm -rf "$APP_DIR"
  mv "$WORK/app" "$APP_DIR"
  write_plist
  launchctl bootstrap "gui/$(id -u)" "$PLIST"

  for _ in {1..20}; do
    if curl -fs -o /dev/null http://127.0.0.1:47823/newtab.html; then
      echo "Done. Press Cmd+T to open LaunchTab in: $FOUND."
      case "$FOUND" in Dia) ;; *) echo "If macOS asks whether LaunchTab may control the browser, choose Allow." ;; esac
      return
    fi
    sleep 0.25
  done
  fail "the helper did not start."
}

# Kept in one function so a half-downloaded script does nothing.
if [ "${1:-}" = "uninstall" ]; then uninstall; else install "${1:-}"; fi
