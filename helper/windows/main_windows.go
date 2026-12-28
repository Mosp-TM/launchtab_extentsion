// LaunchTab for browsers on Windows. A page cannot replace the new tab of every
// browser, so this small background program serves the LaunchTab page on 127.0.0.1
// and opens it when Ctrl+T is pressed in a browser it knows (browser.go).
package main

import (
	"embed"
	"io/fs"
	"os"
	"os/exec"
	"runtime"
)

//go:embed all:web
var webFiles embed.FS

func main() {
	web, err := fs.Sub(webFiles, "web")
	if err != nil {
		os.Exit(1)
	}
	listener, err := listen()
	if err != nil {
		os.Exit(1) // Another copy is running already.
	}
	go func() {
		_ = newServer(web).Serve(listener)
		os.Exit(1)
	}()

	// Windows sends the key and window messages to the thread that asked for them.
	runtime.LockOSThread()
	watchCtrlT(func(program string) {
		command := exec.Command(program, newTabURL)
		if command.Start() == nil {
			go func() { _ = command.Wait() }()
		}
	})
}
