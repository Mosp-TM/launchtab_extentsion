# LaunchTab

ভাষা: [English](README.md) | বাংলা

শান্ত একটা new tab page: search, shortcut, ঘড়ি আর নোট। ফ্রি আর open source (MIT)।

## Install

একটাই command। Admin password লাগে না। Update করতে আবার একই command চালান।

**Mac** (macOS 13 বা নতুন), Terminal-এ। Chrome, Edge, Brave, Vivaldi, Chromium আর Dia-র জন্য:

```bash
curl -fsSL https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/install.sh | bash
```

**Windows** 10 বা 11 (64-bit), PowerShell-এ। Chrome, Edge, Brave, Chromium আর Dia-র জন্য:

```powershell
irm https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/install.ps1 | iex
```

তারপর browser-এ `Cmd+T` (Mac) বা `Ctrl+T` (Windows) চাপুন। Mac-এ LaunchTab browser নিয়ন্ত্রণের অনুমতি চাইলে **Allow** চাপুন।

- Browser-এর `+` button-এ browser-এর নিজের page-ই আসবে।
- Chrome, Edge আর Brave-এর private window-তে LaunchTab খোলে না। Dia কোন window private সেটা জানায় না, তাই সেখানে খোলে।

মুছতে চাইলে Mac-এ:

```bash
curl -fsSL https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/install.sh | bash -s uninstall
```

Windows-এ:

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/install.ps1))) uninstall
```

## যা যা আছে

- Shortcut যোগ, বদল, সাজানো, আর keyboard দিয়ে খোলা
- Google, DuckDuckGo, Bing বা Brave দিয়ে search
- Alarm-সহ নোট: mouse ডান কিনারায় রাখুন
- প্রতিদিন নতুন wallpaper, বা নিজের ছবি
- পাঁচ রকম ঘড়ি, light আর dark theme, বাংলা আর English
- চাইলে AbabilX দিয়ে sign in: যেখানে sign in করবেন সেখানেই আপনার shortcut

Sign in না করলে সবকিছু আপনার browser-এই থাকে। বিস্তারিত [privacy policy](privacy-policy.md)-তে।
