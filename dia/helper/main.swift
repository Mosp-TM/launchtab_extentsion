// LaunchTab for Dia. Dia ignores new tab extensions, so this small background app
// serves the LaunchTab page on 127.0.0.1 and opens it when Cmd+T is pressed in Dia.
import AppKit
import Carbon.HIToolbox

let diaBundleID = "company.thebrowser.dia"
let port: UInt16 = 47823
let newTabURL = URL(string: "http://127.0.0.1:\(port)/newtab.html")!
var hotKey: EventHotKeyRef?

func openNewTab() {
    guard let dia = NSWorkspace.shared.urlForApplication(withBundleIdentifier: diaBundleID) else { return }
    NSWorkspace.shared.open([newTabURL], withApplicationAt: dia, configuration: NSWorkspace.OpenConfiguration())
}

// Cmd+T is taken only while Dia is the front app, so other apps keep theirs.
func updateHotKey(frontApp: NSRunningApplication?) {
    let diaIsFront = frontApp?.bundleIdentifier == diaBundleID
    if diaIsFront && hotKey == nil {
        let id = EventHotKeyID(signature: 0x4C54_4142, id: 1)
        let status = RegisterEventHotKey(UInt32(kVK_ANSI_T), UInt32(cmdKey), id, GetApplicationEventTarget(), 0, &hotKey)
        if status != noErr { NSLog("Could not register Cmd+T: \(status)") }
    } else if !diaIsFront, let registered = hotKey {
        UnregisterEventHotKey(registered)
        hotKey = nil
    }
}

let webFolder = Bundle.main.executableURL!.resolvingSymlinksInPath()
    .deletingLastPathComponent().appendingPathComponent("web")
let server = PageServer(webFolder: webFolder, port: port)
do {
    try server.start()
} catch {
    NSLog("Could not start the page server: \(error)")
    exit(1)
}

let app = NSApplication.shared
app.setActivationPolicy(.prohibited)

var eventType = EventTypeSpec(eventClass: OSType(kEventClassKeyboard), eventKind: UInt32(kEventHotKeyPressed))
InstallEventHandler(GetApplicationEventTarget(), { _, _, _ in
    openNewTab()
    return noErr
}, 1, &eventType, nil, nil)

NSWorkspace.shared.notificationCenter.addObserver(
    forName: NSWorkspace.didActivateApplicationNotification, object: nil, queue: .main
) { note in
    updateHotKey(frontApp: note.userInfo?[NSWorkspace.applicationUserInfoKey] as? NSRunningApplication)
}
updateHotKey(frontApp: NSWorkspace.shared.frontmostApplication)
app.run()
