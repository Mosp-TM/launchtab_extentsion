// A tiny web server for the LaunchTab page. It listens on 127.0.0.1 only.
import Foundation
import Network

final class PageServer {
    private let webFolder: URL
    private let port: UInt16
    private let queue = DispatchQueue(label: "launchtab.server")
    private var listener: NWListener?
    private let maxHeadSize = 16 * 1024

    private let contentTypes = [
        "html": "text/html; charset=utf-8", "js": "text/javascript", "css": "text/css",
        "png": "image/png", "json": "application/json", "mp3": "audio/mpeg",
        "webp": "image/webp", "woff2": "font/woff2",
    ]
    private let suggestionURLs = [
        "google": "https://suggestqueries.google.com/complete/search?client=firefox&oe=utf8&q=",
        "duckduckgo": "https://duckduckgo.com/ac/?type=list&q=",
        "bing": "https://api.bing.com/osjson.aspx?query=",
        "brave": "https://search.brave.com/api/suggest?q=",
    ]

    init(webFolder: URL, port: UInt16) {
        self.webFolder = webFolder
        self.port = port
    }

    func start() throws {
        let parameters = NWParameters.tcp
        parameters.allowLocalEndpointReuse = true
        parameters.requiredLocalEndpoint = .hostPort(host: "127.0.0.1", port: NWEndpoint.Port(rawValue: port)!)
        let listener = try NWListener(using: parameters)
        listener.stateUpdateHandler = { state in
            if case .failed(let error) = state {
                NSLog("Page server stopped: \(error)")
                exit(1)
            }
        }
        listener.newConnectionHandler = { [weak self] connection in
            guard let self else { return }
            connection.start(queue: self.queue)
            self.queue.asyncAfter(deadline: .now() + 15) { connection.cancel() }
            self.readRequest(connection, received: Data())
        }
        listener.start(queue: queue)
        self.listener = listener
    }

    private func readRequest(_ connection: NWConnection, received: Data) {
        connection.receive(minimumIncompleteLength: 1, maximumLength: 64 * 1024) { [self] data, _, finished, error in
            let request = received + (data ?? Data())
            if let end = request.range(of: Data("\r\n\r\n".utf8)) {
                let head = String(decoding: request[..<end.lowerBound], as: UTF8.self)
                answer(connection, head: head, bodyStart: Data(request[end.upperBound...]))
            } else if finished || error != nil || request.count >= maxHeadSize {
                connection.cancel()
            } else {
                readRequest(connection, received: request)
            }
        }
    }

    private func answer(_ connection: NWConnection, head: String, bodyStart: Data) {
        let lines = head.components(separatedBy: "\r\n")
        let requestLine = lines[0].split(separator: " ")
        var headers: [String: String] = [:]
        for line in lines.dropFirst() {
            guard let colon = line.firstIndex(of: ":") else { continue }
            headers[line[..<colon].lowercased()] = line[line.index(after: colon)...].trimmingCharacters(in: .whitespaces)
        }
        // The Host check stops other websites from reaching this server through DNS tricks.
        guard headers["host"] == "127.0.0.1:\(port)" else { return send(connection, status: "403 Forbidden") }
        guard requestLine.count == 3, let url = URLComponents(string: String(requestLine[1])) else {
            return send(connection, status: "400 Bad Request")
        }
        let method = String(requestLine[0])
        if url.path.hasPrefix(AccountProxy.prefix) {
            guard headers["sec-fetch-site"] == "same-origin" else { return send(connection, status: "403 Forbidden") }
            guard let call = AccountProxy.call(method: method, path: url.path, headers: headers) else {
                return send(connection, status: "404 Not Found")
            }
            return forward(connection, call: call, body: bodyStart, length: Int(headers["content-length"] ?? "0") ?? -1)
        }
        guard method == "GET" else { return send(connection, status: "405 Method Not Allowed") }
        if url.path.hasPrefix("/suggest/") {
            guard headers["sec-fetch-site"] == "same-origin" else { return send(connection, status: "403 Forbidden") }
            return sendSuggestions(connection, url: url)
        }
        sendFile(connection, path: ["/", "/oauth"].contains(url.path) ? "/newtab.html" : url.path)
    }

    private func sendFile(_ connection: NWConnection, path: String) {
        let root = webFolder.resolvingSymlinksInPath().path + "/"
        let file = URL(fileURLWithPath: root + path).standardizedFileURL.resolvingSymlinksInPath()
        guard file.path.hasPrefix(root), let type = contentTypes[file.pathExtension],
              let body = try? Data(contentsOf: file) else {
            return send(connection, status: "404 Not Found")
        }
        send(connection, status: "200 OK", type: type, body: body)
    }

    private func sendSuggestions(_ connection: NWConnection, url: URLComponents) {
        let engine = String(url.path.dropFirst("/suggest/".count))
        let query = url.queryItems?.first { $0.name == "q" }?.value ?? ""
        guard let base = suggestionURLs[engine], !query.isEmpty,
              let encoded = query.addingPercentEncoding(withAllowedCharacters: .alphanumerics),
              let target = URL(string: base + encoded) else {
            return send(connection, status: "404 Not Found")
        }
        URLSession.shared.dataTask(with: URLRequest(url: target, timeoutInterval: 5)) { [self] data, response, _ in
            switch (response as? HTTPURLResponse)?.statusCode {
            case 200: send(connection, status: "200 OK", type: "application/json", body: data ?? Data())
            // Bing says "nothing found" this way.
            case 204: send(connection, status: "200 OK", type: "application/json", body: Data("[]".utf8))
            default: send(connection, status: "502 Bad Gateway")
            }
        }.resume()
    }

    // Waits for the whole body, then passes the call on to AbabilX.
    private func forward(_ connection: NWConnection, call: URLRequest, body: Data, length: Int) {
        guard length >= 0, length <= AccountProxy.maxBody else {
            return send(connection, status: "413 Content Too Large")
        }
        if body.count < length {
            connection.receive(minimumIncompleteLength: 1, maximumLength: length - body.count) { [self] data, _, _, error in
                guard let data, error == nil else { return connection.cancel() }
                forward(connection, call: call, body: body + data, length: length)
            }
            return
        }
        AccountProxy.send(call, body: body.prefix(length)) { [self] status, answer in
            send(connection, status: status, type: "application/json", body: answer)
        }
    }

    private func send(_ connection: NWConnection, status: String, type: String = "text/plain", body: Data = Data()) {
        let head = "HTTP/1.1 \(status)\r\nContent-Type: \(type)\r\nContent-Length: \(body.count)\r\n"
            + "Cache-Control: no-cache\r\nX-Content-Type-Options: nosniff\r\nX-Frame-Options: DENY\r\nReferrer-Policy: no-referrer\r\nConnection: close\r\n\r\n"
        connection.send(content: Data(head.utf8) + body, completion: .contentProcessed { _ in connection.cancel() })
    }
}
