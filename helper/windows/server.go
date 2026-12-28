package main

import (
	"io/fs"
	"mime"
	"net"
	"net/http"
	"net/url"
	"path"
	"strings"
	"time"
)

const (
	address     = "127.0.0.1:47823"
	newTabURL   = "http://" + address + "/newtab.html"
	proxyPrefix = "/ababilx"
	maxBody     = 1 << 20
)

// api can be changed by a test only.
var api = "https://api.ababilx.com"

// Nothing else of the AbabilX API can be reached through here.
var allowedCalls = map[string]bool{
	"POST /auth/oauth/token":      true,
	"GET /launchtab/v1/me":        true,
	"GET /launchtab/v1/shortcuts": true,
	"PUT /launchtab/v1/shortcuts": true,
	"POST /launchtab/v1/sign-out": true,
}

var suggestionURLs = map[string]string{
	"google":     "https://suggestqueries.google.com/complete/search?client=firefox&oe=utf8&q=",
	"duckduckgo": "https://duckduckgo.com/ac/?type=list&q=",
	"bing":       "https://api.bing.com/osjson.aspx?query=",
	"brave":      "https://search.brave.com/api/suggest?q=",
}

var client = &http.Client{
	Timeout:       12 * time.Second,
	CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
}

// listen takes the port on this computer only. A second copy fails here.
func listen() (net.Listener, error) { return net.Listen("tcp4", address) }

func newServer(web fs.FS) *http.Server {
	return &http.Server{Handler: handler(web), ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout: 20 * time.Second, WriteTimeout: 20 * time.Second, MaxHeaderBytes: 16 << 10}
}

// handler serves the LaunchTab page, search suggestions, and the few account
// calls a browser does not let the page make itself. It keeps nothing.
func handler(web fs.FS) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		head := w.Header()
		head.Set("Cache-Control", "no-cache")
		head.Set("X-Content-Type-Options", "nosniff")
		head.Set("X-Frame-Options", "DENY")
		head.Set("Referrer-Policy", "no-referrer")

		isOwnPage := r.Header.Get("Sec-Fetch-Site") == "same-origin"
		engine, isSuggestion := strings.CutPrefix(r.URL.Path, "/suggest/")
		call, isCall := strings.CutPrefix(r.URL.Path, proxyPrefix+"/")
		switch {
		// Stops other websites from reaching this server through DNS tricks.
		case r.Host != address:
			w.WriteHeader(http.StatusForbidden)
		case (isCall || isSuggestion) && !isOwnPage:
			w.WriteHeader(http.StatusForbidden)
		case isCall:
			forward(w, r, "/"+call)
		case r.Method != http.MethodGet:
			w.WriteHeader(http.StatusMethodNotAllowed)
		case isSuggestion:
			suggest(w, r, engine)
		default:
			sendFile(w, web, r.URL.Path)
		}
	})
}

func sendFile(w http.ResponseWriter, web fs.FS, name string) {
	if name == "/" || name == "/oauth" {
		name = "/newtab.html"
	}
	// fs.ReadFile refuses names with ".." in them.
	body, err := fs.ReadFile(web, strings.TrimPrefix(name, "/"))
	if err != nil {
		w.WriteHeader(http.StatusNotFound)
		return
	}
	w.Header().Set("Content-Type", contentType(name))
	_, _ = w.Write(body)
}

// contentType does not ask Windows for the common ones: programs change them there.
func contentType(name string) string {
	switch ext := path.Ext(name); ext {
	case ".js":
		return "text/javascript"
	case ".css":
		return "text/css"
	case ".html":
		return "text/html; charset=utf-8"
	case ".webp":
		return "image/webp"
	case ".woff2":
		return "font/woff2"
	case ".mp3":
		return "audio/mpeg"
	case ".png":
		return "image/png"
	default:
		return mime.TypeByExtension(ext)
	}
}

func suggest(w http.ResponseWriter, r *http.Request, engine string) {
	base, query := suggestionURLs[engine], r.URL.Query().Get("q")
	if base == "" || query == "" {
		w.WriteHeader(http.StatusNotFound)
		return
	}
	request, err := http.NewRequestWithContext(r.Context(), http.MethodGet, base+url.QueryEscape(query), nil)
	if err == nil {
		// Some search engines do not answer a program that is not a browser.
		request.Header.Set("User-Agent", r.UserAgent())
		err = answerWith(w, request, true)
	}
	if err != nil {
		w.WriteHeader(http.StatusBadGateway)
	}
}

func forward(w http.ResponseWriter, r *http.Request, target string) {
	if !allowedCalls[r.Method+" "+target] {
		w.WriteHeader(http.StatusNotFound)
		return
	}
	if r.ContentLength > maxBody {
		w.WriteHeader(http.StatusRequestEntityTooLarge)
		return
	}
	request, err := http.NewRequestWithContext(r.Context(), r.Method, api+target, http.MaxBytesReader(w, r.Body, maxBody))
	if err == nil {
		request.ContentLength = r.ContentLength
		for _, name := range []string{"Authorization", "Content-Type", "User-Agent"} {
			if value := r.Header.Get(name); value != "" {
				request.Header.Set(name, value)
			}
		}
		err = answerWith(w, request, false)
	}
	if err != nil {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadGateway)
		_, _ = w.Write([]byte(`{"success":false,"error":"unreachable"}`))
	}
}
