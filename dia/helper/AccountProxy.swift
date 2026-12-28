// Passes LaunchTab's few account calls on to AbabilX, because a browser does not
// let this page call another site. It keeps nothing and writes nothing down.
import Foundation

enum AccountProxy {
    static let prefix = "/ababilx/"
    static let maxBody = 1024 * 1024

    #if LOCAL_API
    private static let api = "http://localhost:7899"
    #else
    private static let api = "https://api.ababilx.com"
    #endif

    // Nothing else of the API can be reached through here.
    private static let allowed: Set<String> = [
        "POST /auth/oauth/token",
        "GET /launchtab/v1/me",
        "GET /launchtab/v1/shortcuts",
        "PUT /launchtab/v1/shortcuts",
        "POST /launchtab/v1/sign-out",
    ]

    private static let session: URLSession = {
        let settings = URLSessionConfiguration.ephemeral
        settings.timeoutIntervalForRequest = 12
        settings.httpShouldSetCookies = false
        settings.urlCache = nil
        return URLSession(configuration: settings, delegate: NoRedirects(), delegateQueue: nil)
    }()

    static func call(method: String, path: String, headers: [String: String]) -> URLRequest? {
        let target = "/" + path.dropFirst(prefix.count)
        guard allowed.contains("\(method) \(target)"), let url = URL(string: api + target) else { return nil }
        var request = URLRequest(url: url)
        request.httpMethod = method
        for name in ["Authorization", "Content-Type", "User-Agent"] {
            request.setValue(headers[name.lowercased()], forHTTPHeaderField: name)
        }
        return request
    }

    static func send(_ call: URLRequest, body: Data, answer: @escaping (_ status: String, _ body: Data) -> Void) {
        var request = call
        if !body.isEmpty { request.httpBody = body }
        session.dataTask(with: request) { data, response, _ in
            guard let data, let status = (response as? HTTPURLResponse)?.statusCode else {
                return answer("502 Bad Gateway", Data(#"{"success":false,"error":"unreachable"}"#.utf8))
            }
            answer("\(status) \(HTTPURLResponse.localizedString(forStatusCode: status))", data)
        }.resume()
    }
}

private final class NoRedirects: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
        completionHandler(nil)
    }
}
