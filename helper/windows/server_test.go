package main

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"
)

func ask(t *testing.T, method, target, body string, change func(*http.Request)) *httptest.ResponseRecorder {
	t.Helper()
	web := fstest.MapFS{"newtab.html": {Data: []byte("page")}, "fonts/a.woff2": {Data: []byte("font")}}
	r := httptest.NewRequest(method, "http://"+address+target, strings.NewReader(body))
	r.Header.Set("Sec-Fetch-Site", "same-origin")
	if change != nil {
		change(r)
	}
	w := httptest.NewRecorder()
	handler(web).ServeHTTP(w, r)
	return w
}

func TestThePageAndNothingAroundIt(t *testing.T) {
	for target, want := range map[string]int{"/": 200, "/newtab.html": 200, "/oauth?code=x": 200, "/fonts/a.woff2": 200,
		"/nope.html": 404, "/../go.mod": 404, "/%2e%2e/go.mod": 404, "/fonts/../../go.mod": 404, "/fonts": 404} {
		if w := ask(t, "GET", target, "", nil); w.Code != want {
			t.Errorf("%s: %d, want %d", target, w.Code, want)
		}
	}
	if w := ask(t, "GET", "/fonts/a.woff2", "", nil); w.Header().Get("Content-Type") != "font/woff2" {
		t.Error("wrong type for a font: ", w.Header())
	}
	if w := ask(t, "POST", "/newtab.html", "", nil); w.Code != 405 {
		t.Error("POST: ", w.Code)
	}
}

func TestOtherSitesAreRefused(t *testing.T) {
	foreign := func(r *http.Request) { r.Host = "evil.example" }
	crossSite := func(r *http.Request) { r.Header.Set("Sec-Fetch-Site", "cross-site") }
	program := func(r *http.Request) { r.Header.Del("Sec-Fetch-Site") }
	if w := ask(t, "GET", "/", "", foreign); w.Code != 403 {
		t.Error("another host name: ", w.Code)
	}
	for _, target := range []string{"/suggest/google?q=cat", "/ababilx/launchtab/v1/me"} {
		for name, change := range map[string]func(*http.Request){"site": crossSite, "program": program} {
			if w := ask(t, "GET", target, "", change); w.Code != 403 {
				t.Errorf("another %s asks %s: %d", name, target, w.Code)
			}
		}
	}
}

func TestAccountCallsArePassedOn(t *testing.T) {
	var got string
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		body, _ := io.ReadAll(r.Body)
		got = r.Method + " " + r.URL.Path + " " + r.Header.Get("Authorization") + " " + r.Header.Get("Cookie") + string(body)
		w.WriteHeader(409)
		_, _ = w.Write([]byte(`{"error":"conflict"}`))
	}))
	defer server.Close()
	before := api
	api = server.URL
	defer func() { api = before }()

	w := ask(t, "PUT", "/ababilx/launchtab/v1/shortcuts", "list", func(r *http.Request) {
		r.Header.Set("Authorization", "Bearer t")
		r.Header.Set("Cookie", "secret=1")
	})
	if w.Code != 409 || w.Body.String() != `{"error":"conflict"}` || got != "PUT /launchtab/v1/shortcuts Bearer t list" {
		t.Fatalf("%d %s, server got %q", w.Code, w.Body, got)
	}
	got = ""
	for target, method := range map[string]string{"/ababilx/api/me": "GET", "/ababilx/launchtab/v1/shortcuts": "DELETE",
		"/ababilx/launchtab/v1/../../api/me": "GET", "/ababilx/launchtab/v1/%2e%2e/%2e%2e/api/me": "GET", "/ababilx//launchtab/v1/me": "GET"} {
		if w := ask(t, method, target, "", nil); w.Code != 404 || got != "" {
			t.Errorf("%s %s: %d, server got %q", method, target, w.Code, got)
		}
	}
	if w := ask(t, "PUT", "/ababilx/launchtab/v1/shortcuts", strings.Repeat("a", maxBody+1), nil); w.Code != 413 {
		t.Error("too large: ", w.Code)
	}
	server.Close()
	if w := ask(t, "GET", "/ababilx/launchtab/v1/me", "", nil); w.Code != 502 {
		t.Error("server away: ", w.Code)
	}
}

func TestOnlyBrowsersAreBrowsers(t *testing.T) {
	for program, want := range map[string]bool{`C:\Program Files\Google\Chrome\Application\chrome.exe`: true,
		`C:\Program Files (x86)\Microsoft\Edge\Application\MSEDGE.EXE`: true, `C:\Windows\explorer.exe`: false,
		`C:\x\notchrome.exe`: false, `C:\chrome.exe\other.exe`: false, "": false} {
		if isBrowser(program) != want {
			t.Errorf("%q: %v", program, !want)
		}
	}
}

func TestPrivateWindowsAreKnown(t *testing.T) {
	for _, window := range []struct {
		title, spoken string
		private       bool
	}{
		{"Example - Google Chrome", "Example - Google Chrome", false},
		{"Example - Google Chrome", "Example - Google Chrome - Murad", false},
		{"Example (1) - Google Chrome", "Example (1) - Google Chrome", false},
		{"Example - Google Chrome", "Example - Google Chrome (Incognito)", true},
		{"Example - Google Chrome", "Example - Google Chrome (ছদ্মবেশী)", true},
		{"Example - Google Chrome", "Example - Google Chrome（シークレット）", true},
		{"about:blank - [InPrivate] - Microsoft\u200b Edge", "", true},
		{"about:blank - Profile 1 - Microsoft\u200b Edge", "about:blank - Microsoft Edge", false},
		{"Example - Google Chrome", "", false},
	} {
		if got := isPrivateWindow(window.title, window.spoken); got != window.private {
			t.Errorf("%q, %q: %v", window.title, window.spoken, got)
		}
	}
}
