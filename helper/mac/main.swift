// LaunchTab for browsers on a Mac. A page cannot replace the new tab of every
// browser, so this small background app serves the LaunchTab page on 127.0.0.1 and
// opens it when Cmd+T is pressed in a browser it knows (Browser.swift).
import AppKit
import Carbon.HIToolbox

let port: UInt16 = 47823
let newTabURL = URL(string: "http://127.0.0.1:\(port)/newtab.html")!
// Asking for permission and opening a tab can take a while, so not on the main thread.
let browserQueue = DispatchQueue(label: "launchtab.browser")
var hotKey: EventHotKeyRef?

func takeCmdT() {
    guard hotKey == nil else { return }
    let id = EventHotKeyID(signature: 0x4C54_4142, id: 1)
    let status = RegisterEventHotKey(UInt32(kVK_ANSI_T), UInt32(cmdKey), id, GetApplicationEventTarget(), 0, &hotKey)
    if status != noErr { NSLog("Could not register Cmd+T: \(status)") }
}

func giveCmdTBack() {
    guard let registered = hotKey else { return }
    UnregisterEventHotKey(registered)
    hotKey = nil
}

// Cmd+T is taken only while a known browser is in front and only when we may open
// tabs in it. Everywhere else the key keeps its own meaning.
func frontAppChanged(_ app: NSRunningApplication?) {
    giveCmdTBack()
    guard let browser = Browser.of(app) else { return }
    browserQueue.async {
        let isAllowed = browser.isAllowed()
        DispatchQueue.main.async {
            let isStillInFront = NSWorkspace.shared.frontmostApplication?.bundleIdentifier == browser.bundleID
            if isAllowed && isStillInFront { takeCmdT() }
        }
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
    if let browser = Browser.of(NSWorkspace.shared.frontmostApplication) {
        browserQueue.async { browser.openNewTab(newTabURL) }
    }
    return noErr
}, 1, &eventType, nil, nil)

NSWorkspace.shared.notificationCenter.addObserver(
    forName: NSWorkspace.didActivateApplicationNotification, object: nil, queue: .main
) { note in
    frontAppChanged(note.userInfo?[NSWorkspace.applicationUserInfoKey] as? NSRunningApplication)
}
frontAppChanged(NSWorkspace.shared.frontmostApplication)
app.run()
