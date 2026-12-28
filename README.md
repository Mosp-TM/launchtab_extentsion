# LaunchTab

Language: English | [বাংলা](README.bn.md)

A calm new tab page: search, shortcuts, a clock and notes. Free and open source (MIT).

## Install for Dia on a Mac

Run this in Terminal, then press `Cmd+T` in Dia. No admin password is needed.

```bash
curl -fsSL https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/dia/install.sh | bash
```

Run it again to update. To remove it:

```bash
curl -fsSL https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/dia/install.sh | bash -s uninstall
```

It needs a Mac with Apple silicon and macOS 14 or newer. Dia does not let extensions change the new tab page, so a small helper runs in the background, takes `Cmd+T` only while Dia is in front, and serves the page at `http://127.0.0.1:47823`. Dia's `+` button still opens Dia's own page.

## Use in Chrome

```bash
bun install && bun run build
```

Open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and select `dist-extension`. Signing in is not available in this version.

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
bun test            # unit tests
bun run lint        # ESLint
dia/build.sh        # builds launchtab-dia.zip (needs Xcode tools)
bash dia/install.sh ./launchtab-dia.zip && bash dia/test.sh
```

A release is `launchtab-dia.zip` attached to a GitHub release; the install command takes the latest one.
