package main

import (
	"syscall"
	"unsafe"
)

var (
	user32   = syscall.NewLazyDLL("user32.dll")
	kernel32 = syscall.NewLazyDLL("kernel32.dll")

	getForegroundWindow      = user32.NewProc("GetForegroundWindow")
	getWindowThreadProcessID = user32.NewProc("GetWindowThreadProcessId")
	getWindowText            = user32.NewProc("GetWindowTextW")
	setWinEventHook          = user32.NewProc("SetWinEventHook")
	registerHotKey           = user32.NewProc("RegisterHotKey")
	unregisterHotKey         = user32.NewProc("UnregisterHotKey")
	getMessage               = user32.NewProc("GetMessageW")
	dispatchMessage          = user32.NewProc("DispatchMessageW")
	queryProcessImageName    = kernel32.NewProc("QueryFullProcessImageNameW")
)

const (
	eventForeground = 0x0003
	eventNameChange = 0x800C
	messageHotKey   = 0x0312
	modControl      = 0x0002
	modNoRepeat     = 0x4000
	keyT            = 0x54
	hotKeyID        = 1
	queryLimited    = 0x1000
	objectWindow    = 0
)

type message struct {
	window  uintptr
	kind    uint32
	wParam  uintptr
	lParam  uintptr
	time    uint32
	x, y    int32
	private uint32
}

// programOf returns the path of the program that owns a window, or "".
func programOf(window uintptr) string {
	var id uint32
	getWindowThreadProcessID.Call(window, uintptr(unsafe.Pointer(&id)))
	process, err := syscall.OpenProcess(queryLimited, false, id)
	if err != nil {
		return ""
	}
	defer syscall.CloseHandle(process)
	text := make([]uint16, 32768)
	size := uint32(len(text))
	ok, _, _ := queryProcessImageName.Call(uintptr(process), 0, uintptr(unsafe.Pointer(&text[0])), uintptr(unsafe.Pointer(&size)))
	if ok == 0 {
		return ""
	}
	return syscall.UTF16ToString(text[:size])
}

func titleOf(window uintptr) string {
	text := make([]uint16, 1024)
	size, _, _ := getWindowText.Call(window, uintptr(unsafe.Pointer(&text[0])), uintptr(len(text)))
	return syscall.UTF16ToString(text[:size])
}

// watchCtrlT runs until the program ends. Ctrl+T is taken only while a known
// browser is in front. Everywhere else the key keeps its own meaning.
func watchCtrlT(open func(program string)) {
	coInitialize.Call(0, 2) // spokenNameOf needs it, on this thread
	program := ""           // the browser in front, while we have the key
	look := func() {
		window, _, _ := getForegroundWindow.Call()
		front := programOf(window)
		if !isBrowser(front) || isPrivateWindow(titleOf(window), spokenNameOf(window)) {
			front = ""
		}
		switch {
		case front != "" && program == "":
			if ok, _, _ := registerHotKey.Call(0, hotKeyID, modControl|modNoRepeat, keyT); ok == 0 {
				front = ""
			}
		case front == "" && program != "":
			unregisterHotKey.Call(0, hotKeyID)
		}
		program = front
	}

	// While we ask a window for its name, Windows can report the next change. That
	// one waits, so an old answer never comes last.
	isLooking, lookAgain := false, false
	lookInTurn := func() {
		lookAgain = true
		if isLooking {
			return
		}
		isLooking = true
		for lookAgain {
			lookAgain = false
			look()
		}
		isLooking = false
	}

	changed := syscall.NewCallback(func(hook, event, window, object, child, thread, time uintptr) uintptr {
		if event == eventNameChange {
			if front, _, _ := getForegroundWindow.Call(); object != objectWindow || window != front {
				return 0
			}
		}
		lookInTurn()
		return 0
	})
	setWinEventHook.Call(eventForeground, eventForeground, 0, changed, 0, 0, 0)
	// A window gets its title a moment after it is shown.
	setWinEventHook.Call(eventNameChange, eventNameChange, 0, changed, 0, 0, 0)
	lookInTurn()

	var next message
	for {
		more, _, _ := getMessage.Call(uintptr(unsafe.Pointer(&next)), 0, 0, 0)
		if int32(more) <= 0 {
			return
		}
		if next.kind == messageHotKey && program != "" {
			open(program)
		}
		dispatchMessage.Call(uintptr(unsafe.Pointer(&next)))
	}
}
