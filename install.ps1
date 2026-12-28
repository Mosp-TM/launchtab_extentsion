# Makes Ctrl+T open LaunchTab in Chrome, Edge, Brave, Chromium and Dia on Windows.
# No administrator rights needed. Run in PowerShell:
#   Install:   irm https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/install.ps1 | iex
#   Uninstall: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/Mosp-TM/launchtab_extentsion/main/install.ps1))) uninstall
#   Local exe: .\install.ps1 .\LaunchTab-windows.exe

& {
  $ErrorActionPreference = "Stop"
  $ProgressPreference = "SilentlyContinue"
  $what = [string]$args[0]
  $url = "https://github.com/Mosp-TM/launchtab_extentsion/releases/latest/download/LaunchTab-windows.exe"
  $folder = Join-Path $env:LOCALAPPDATA "LaunchTab"
  $program = Join-Path $folder "LaunchTab.exe"
  $autostart = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run"

  function Stop-LaunchTab {
    Get-Process -Name "LaunchTab" -ErrorAction SilentlyContinue |
      Where-Object { $_.Path -eq $program } |
      ForEach-Object { $_ | Stop-Process -Force; $_.WaitForExit(5000) | Out-Null }
  }

  if ($what -eq "uninstall") {
    Stop-LaunchTab
    Remove-ItemProperty -Path $autostart -Name "LaunchTab" -ErrorAction SilentlyContinue
    if (Test-Path $folder) { Remove-Item $folder -Recurse -Force }
    Write-Host "LaunchTab removed. Ctrl+T is back to normal."
    return
  }

  # The download is complete before anything old is touched.
  $new = Join-Path ([IO.Path]::GetTempPath()) ("LaunchTab-" + [guid]::NewGuid() + ".exe")
  try {
    if ($what) {
      Copy-Item $what $new
    } else {
      [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
      Invoke-WebRequest $url -OutFile $new -UseBasicParsing
    }
    Stop-LaunchTab
    New-Item $folder -ItemType Directory -Force | Out-Null
    Move-Item $new $program -Force
  } finally {
    if (Test-Path $new) { Remove-Item $new -Force }
  }

  # A new Windows account has no such key yet.
  if (-not (Test-Path $autostart)) { New-Item $autostart -Force | Out-Null }
  New-ItemProperty -Path $autostart -Name "LaunchTab" -Value "`"$program`"" -PropertyType String -Force | Out-Null
  Start-Process $program

  foreach ($try in 1..20) {
    try {
      Invoke-WebRequest "http://127.0.0.1:47823/newtab.html" -UseBasicParsing -TimeoutSec 2 | Out-Null
      Write-Host "Done. Press Ctrl+T in Chrome, Edge, Brave or Dia to open LaunchTab."
      return
    } catch { Start-Sleep -Milliseconds 250 }
  }
  throw "LaunchTab did not start."
} $args[0]
