# LaunchTab

Language: English | [বাংলা](README.bn.md)

A calm new tab page: search, shortcuts, a clock and notes. Free and open source (MIT).

## Install

One command. No admin rights are needed. Run it again to update.

**Mac** (macOS 13 or newer), in Terminal. For Chrome, Edge, Brave, Vivaldi, Chromium and Dia:

```bash
curl -fsSL https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/install.sh | bash
```

**Windows** 10 or 11 (64-bit), in PowerShell. For Chrome, Edge, Brave, Chromium and Dia:

```powershell
irm https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/install.ps1 | iex
```

Then press `Cmd+T` (Mac) or `Ctrl+T` (Windows) in your browser. On a Mac, choose **Allow** when it asks whether LaunchTab may control the browser: LaunchTab needs it to see that a window is not private, and to open the tab.

### Good to know

- Some browsers do not let an extension change the new tab page, so a small helper runs in the background. It takes the keys only while a browser is in front, and serves the page at `http://127.0.0.1:47823`.
- The browser's own `+` button still opens the browser's page.
- In a private window of Chrome, Edge or Brave the keys stay the browser's own. Dia does not tell which windows are private, so LaunchTab opens there too.
- The helper is not signed yet, so a virus scanner may ask about it.

### Remove it

```bash
curl -fsSL https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/install.sh | bash -s uninstall
```

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/install.ps1))) uninstall
```

## What it does

- Shortcuts you can add, edit, reorder and open with keys
- Search with Google, DuckDuckGo, Bing or Brave, with suggestions
- Notes with alarms: rest the mouse at the right edge
- A new wallpaper every day, or your own picture
- Five clock styles, light and dark themes, English and Bangla
- Optional sign-in with AbabilX: your shortcuts in every browser where you sign in

Without signing in, everything stays in your browser. See the [privacy policy](privacy-policy.md).

## Development

```bash
bun test && bun run lint       # the page
helper/build-mac.sh            # launchtab-mac.zip, needs Xcode tools
helper/build-windows.sh        # LaunchTab-windows.exe, needs Go, runs on any system
bash install.sh ./launchtab-mac.zip && bash helper/test.sh
```

GitHub runs the installers on a Mac with Apple silicon, a Mac with Intel and on Windows, where it also presses `Ctrl+T` in Chrome and Edge (`.github/workflows/helpers.yml`).

A release needs both files, `launchtab-mac.zip` and `LaunchTab-windows.exe`: the install commands take them from the latest one.

As a normal Chrome extension: `bun install && bun run build`, then **Load unpacked** the folder `dist-extension` in `chrome://extensions`. Signing in is not available there.
