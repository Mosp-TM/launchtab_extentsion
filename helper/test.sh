#!/bin/bash
# Checks the installed helper's local page server, on a Mac or on Windows (Git Bash).
set -u
BASE="http://127.0.0.1:47823"
FAILED=0

check() { # name, expected status, curl arguments
  local name="$1" expected="$2"; shift 2
  local actual
  actual=$(curl -s -m 10 -o /dev/null -w '%{http_code}' --path-as-is "$@")
  if [ "$actual" = "$expected" ]; then echo "pass  $name"; else echo "FAIL  $name (got $actual, want $expected)"; FAILED=1; fi
}

check "page loads" 200 "$BASE/newtab.html"
check "root opens the page" 200 "$BASE/"
check "alarm sound is there" 200 "$BASE/video/alarmsounds.mp3"
check "unknown file" 404 "$BASE/nope.html"
check "path traversal" 404 "$BASE/../LaunchTab"
check "encoded path traversal" 404 "$BASE/%2e%2e/%2e%2e/%2e%2e/.zshrc"
check "foreign Host header" 403 -H "Host: evil.example" "$BASE/newtab.html"
check "POST" 405 -X POST "$BASE/newtab.html"
check "suggestions from another site" 403 -H "Sec-Fetch-Site: cross-site" "$BASE/suggest/google?q=cat"
check "unknown search engine" 404 -H "Sec-Fetch-Site: same-origin" "$BASE/suggest/evil?q=cat"
for engine in google duckduckgo bing brave; do
  check "$engine suggestions" 200 -A "Mozilla/5.0 AppleWebKit/537.36 Chrome/140 Safari/537.36" -H "Sec-Fetch-Site: same-origin" "$BASE/suggest/$engine?q=cat"
done

SAME="Sec-Fetch-Site: same-origin"
check "way back from the sign-in page" 200 "$BASE/oauth?code=x&state=y"
check "account call without signing in" 401 -H "$SAME" "$BASE/ababilx/launchtab/v1/me"
check "account call from another site" 403 -H "Sec-Fetch-Site: cross-site" "$BASE/ababilx/launchtab/v1/me"
check "account call from another program" 403 "$BASE/ababilx/launchtab/v1/me"
check "other parts of the API" 404 -H "$SAME" "$BASE/ababilx/api/me"
check "a way around the list" 404 -H "$SAME" "$BASE/ababilx/launchtab/v1/../../api/me"
check "an encoded way around" 404 -H "$SAME" "$BASE/ababilx/launchtab/v1/%2e%2e/%2e%2e/api/me"
check "DELETE" 404 -X DELETE -H "$SAME" "$BASE/ababilx/launchtab/v1/shortcuts"
check "a body that is too large" 413 -X PUT -H "$SAME" -H "Content-Length: 99999999" -H "Expect:" --data x "$BASE/ababilx/launchtab/v1/shortcuts"
check "a wrong code" 400 -X POST -H "$SAME" -d "grant_type=authorization_code&client_id=ababilx-launchtab&code=x&redirect_uri=x&code_verifier=x" "$BASE/ababilx/auth/oauth/token"

if command -v lsof >/dev/null; then
  LISTENING=$(lsof -nP -iTCP:47823 -sTCP:LISTEN | awk 'NR>1{print $9}' | sort -u)
else
  LISTENING=$(netstat -an | awk '/:47823 .*LISTENING/{print $2}' | sort -u)
fi
if [ "$LISTENING" = "127.0.0.1:47823" ]; then echo "pass  listens on 127.0.0.1 only"; else echo "FAIL  listens on $LISTENING"; FAILED=1; fi
exit $FAILED
