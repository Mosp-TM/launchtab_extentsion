package main

import (
	"path/filepath"
	"strings"
)

// The browsers LaunchTab works in, by the name of their program. Vivaldi draws its
// own windows, so we could not tell a private one.
var browsers = map[string]bool{
	"chrome.exe": true, "msedge.exe": true, "brave.exe": true, "chromium.exe": true, "dia.exe": true,
}

func isBrowser(program string) bool {
	return browsers[strings.ToLower(filepath.Base(strings.ReplaceAll(program, `\`, "/")))]
}

// isPrivateWindow reports whether a window is Incognito or InPrivate. Ctrl+T there
// stays the browser's own: a private window must stay private. Edge says it in the
// title. Chrome adds it to the spoken name only, in brackets and in the language
// of the person: "Title - Google Chrome (Incognito)".
func isPrivateWindow(title, spokenName string) bool {
	if strings.Contains(title, "[InPrivate]") {
		return true
	}
	added, isLonger := strings.CutPrefix(spokenName, title)
	added = strings.TrimSpace(added)
	return isLonger && (strings.HasPrefix(added, "(") || strings.HasPrefix(added, "（"))
}
