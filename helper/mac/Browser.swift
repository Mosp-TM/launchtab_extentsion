// The browsers LaunchTab works in, and how to open a new tab in each.
import AppKit

struct Browser {
    let bundleID: String
    // Browsers made from Chrome tell whether a window is private. macOS asks the
    // person once for each of them. Dia does not tell, so it needs no permission.
    let tellsPrivateWindows: Bool

    static let all = [
        Browser(bundleID: "company.thebrowser.dia", tellsPrivateWindows: false),
        Browser(bundleID: "com.google.Chrome", tellsPrivateWindows: true),
        Browser(bundleID: "com.microsoft.edgemac", tellsPrivateWindows: true),
        Browser(bundleID: "com.brave.Browser", tellsPrivateWindows: true),
        Browser(bundleID: "com.vivaldi.Vivaldi", tellsPrivateWindows: true),
        Browser(bundleID: "org.chromium.Chromium", tellsPrivateWindows: true),
    ]

    static func of(_ app: NSRunningApplication?) -> Browser? {
        all.first { $0.bundleID == app?.bundleIdentifier }
    }

    /// Whether macOS lets us open tabs here. May wait for the person to answer.
    func isAllowed() -> Bool {
        guard tellsPrivateWindows else { return true }
        var target = NSAppleEventDescriptor(bundleIdentifier: bundleID).aeDesc!.pointee
        return AEDeterminePermissionToAutomateTarget(&target, typeWildCard, typeWildCard, true) == noErr
    }

    func openNewTab(_ page: URL) {
        guard tellsPrivateWindows else { return openAsLink(page) }
        // A private window gets the browser's own new tab: it must stay private.
        let script = NSAppleScript(source: """
        tell application id "\(bundleID)"
            if (count windows) is 0 then return "no window"
            if mode of front window is "normal" then
                make new tab at end of tabs of front window with properties {URL:"\(page.absoluteString)"}
            else
                make new tab at end of tabs of front window
            end if
            return "opened"
        end tell
        """)
        var problem: NSDictionary?
        let result = script?.executeAndReturnError(&problem).stringValue
        if let problem { NSLog("Could not open a tab in \(bundleID): \(problem)") }
        if result == "no window" { openAsLink(page) }
    }

    private func openAsLink(_ page: URL) {
        guard let app = NSWorkspace.shared.urlForApplication(withBundleIdentifier: bundleID) else { return }
        NSWorkspace.shared.open([page], withApplicationAt: app, configuration: NSWorkspace.OpenConfiguration())
    }
}
