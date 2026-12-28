package main

import (
	"flag"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"
)

// ui presses real keys in real browsers, with LaunchTab installed and running:
//
//	go test -run TestCtrlT -ui .
var ui = flag.Bool("ui", false, "press Ctrl+T in the browsers of this computer")

var keyEvent = user32.NewProc("keybd_event")

func pressCtrlT() {
	const control, up = 0x11, 2
	keyEvent.Call(control, 0, 0, 0)
	keyEvent.Call(keyT, 0, 0, 0)
	keyEvent.Call(keyT, 0, up, 0)
	keyEvent.Call(control, 0, up, 0)
}

func front() (window uintptr, title, spoken string) {
	window, _, _ = getForegroundWindow.Call()
	return window, titleOf(window), spokenNameOf(window)
}

// waitFor looks for up to 15 seconds for a window in front whose names hold text.
func waitFor(t *testing.T, text string) uintptr {
	t.Helper()
	for range 60 {
		if window, title, spoken := front(); strings.Contains(title+spoken, text) {
			return window
		}
		time.Sleep(250 * time.Millisecond)
	}
	_, title, spoken := front()
	t.Fatalf("no window with %q; in front: %q, spoken %q", text, title, spoken)
	return 0
}

func TestCtrlT(t *testing.T) {
	if !*ui {
		t.Skip("only with -ui")
	}
	for _, browser := range []struct{ name, program, private, privateMark string }{
		{"Chrome", `C:\Program Files\Google\Chrome\Application\chrome.exe`, "--incognito", "(Incognito)"},
		{"Edge", `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`, "--inprivate", "[InPrivate]"},
	} {
		t.Run(browser.name, func(t *testing.T) {
			// Windows answers only the thread that said it wants to ask.
			runtime.LockOSThread()
			coInitialize.Call(0, 2)
			defer func() {
				_ = exec.Command("taskkill", "/F", "/T", "/IM", filepath.Base(browser.program)).Run()
				time.Sleep(2 * time.Second)
			}()
			start := func(arguments ...string) {
				if err := exec.Command(browser.program, append(arguments, "--no-first-run", "--no-default-browser-check")...).Start(); err != nil {
					t.Fatal(err)
				}
			}
			start("https://example.com")
			normal := waitFor(t, "Example Domain")
			time.Sleep(time.Second)
			pressCtrlT()
			if waitFor(t, "LaunchTab") != normal {
				t.Error("LaunchTab opened in another window")
			}

			start(browser.private, "https://example.com")
			private := waitFor(t, browser.privateMark)
			waitFor(t, "Example Domain")
			time.Sleep(time.Second)
			pressCtrlT()
			time.Sleep(3 * time.Second)
			window, title, spoken := front()
			if window != private || strings.Contains(title, "LaunchTab") || strings.Contains(title, "Example Domain") {
				t.Errorf("private window: same %v, title %q, spoken %q", window == private, title, spoken)
			}
		})
	}
	runtime.LockOSThread() // a key belongs to the thread that took it
	// With another program in front the key is free again.
	if err := exec.Command("notepad.exe").Start(); err != nil {
		t.Fatal(err)
	}
	waitFor(t, "Notepad")
	time.Sleep(time.Second)
	if ok, _, _ := registerHotKey.Call(0, 7, modControl, keyT); ok == 0 {
		t.Error("Ctrl+T is still taken outside of browsers")
	}
	unregisterHotKey.Call(0, 7)
}
