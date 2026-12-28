#!/bin/bash
# Makes Cmd+T in the Dia browser open LaunchTab. No admin password needed.
# Install:   curl -fsSL https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/dia/install.sh | bash
# Uninstall: curl -fsSL https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/dia/install.sh | bash -s uninstall
# Local zip: bash dia/install.sh ./launchtab-dia.zip
set -euo pipefail

LABEL="com.mosp.launchtab-dia"
ZIP_URL="https://github.com/Mosp-TM/launchtab_extentsion/releases/latest/download/launchtab-dia.zip"
APP_DIR="$HOME/Library/Application Support/LaunchTabDia"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
SERVICE="gui/$(id -u)/$LABEL"

fail() { echo "LaunchTab: $1" >&2; exit 1; }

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
  echo "LaunchTab removed. Cmd+T in Dia is back to normal."
}

write_plist() {
  mkdir -p "$(dirname "$PLIST")"
  cat > "$PLIST" <<XML
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$LABEL</string>
<key>ProgramArguments</key><array><string>$APP_DIR/launchtab-dia</string></array>
<key>RunAtLoad</key><true/>
<key>KeepAlive</key><true/>
<key>LimitLoadToSessionType</key><string>Aqua</string>
</dict></plist>
XML
}

install() {
  [ "$(uname -s)" = "Darwin" ] || fail "this works on macOS only."
  [ "$(uname -m)" = "arm64" ] || fail "this needs a Mac with Apple silicon, like Dia itself."
  [ -d "/Applications/Dia.app" ] || [ -d "$HOME/Applications/Dia.app" ] || fail "Dia is not installed."

  WORK=$(mktemp -d)
  trap 'rm -rf "$WORK"' EXIT
  if [ -n "${1:-}" ]; then
    cp "$1" "$WORK/launchtab.zip"
  else
    curl -fsSL "$ZIP_URL" -o "$WORK/launchtab.zip" || fail "download failed."
  fi
  unzip -q "$WORK/launchtab.zip" -d "$WORK/app"
  [ -x "$WORK/app/launchtab-dia" ] && [ -f "$WORK/app/web/newtab.html" ] || fail "the download is broken."

  stop_helper
  rm -rf "$APP_DIR"
  mv "$WORK/app" "$APP_DIR"
  write_plist
  launchctl bootstrap "gui/$(id -u)" "$PLIST"

  for _ in {1..20}; do
    if curl -fs -o /dev/null http://127.0.0.1:47823/newtab.html; then
      echo "Done. Press Cmd+T in Dia to open LaunchTab."
      return
    fi
    sleep 0.25
  done
  fail "the helper did not start."
}

# Kept in one function so a half-downloaded script does nothing.
if [ "${1:-}" = "uninstall" ]; then uninstall; else install "${1:-}"; fi
