import { forgetAccount, useAccountStore } from "@/store/accountStore";
import { CLIENT_ID, REDIRECT_URI, SIGN_IN_SITE } from "./addresses";
import { callAccount, requestTokens } from "./api";

// Kept in this tab while the person is on the sign-in page.
const PENDING_KEY = "launchtab-sign-in";

const base64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const randomText = () => base64Url(crypto.getRandomValues(new Uint8Array(32)));

/** Leaves this page for the AbabilX sign-in page. */
export async function startSignIn() {
  const verifier = randomText();
  const state = randomText();
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ verifier, state }));
  const request = new URLSearchParams({
    response_type: "code",
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: "launchtab",
    state,
    code_challenge: base64Url(new Uint8Array(hash)),
    code_challenge_method: "S256",
  });
  window.location.assign(`${SIGN_IN_SITE}/auth/oauth/authorize?${request}`);
}

export type SignInResult = "none" | "done" | "cancelled" | "failed";

/** Finishes a sign-in when this page was opened by the way back from it. */
export async function finishSignIn(): Promise<SignInResult> {
  if (window.location.pathname !== "/oauth") return "none";
  const answer = new URLSearchParams(window.location.search);
  // The code must not stay in the address bar or the history.
  window.history.replaceState(null, "", "/newtab.html");
  const pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? "null") as {
    verifier: string;
    state: string;
  } | null;
  sessionStorage.removeItem(PENDING_KEY);

  // A link from somebody else has no state that this tab made.
  if (!pending || answer.get("state") !== pending.state) return "failed";
  if (answer.get("error") === "access_denied") return "cancelled";
  const code = answer.get("code");
  if (!code) return "failed";
  try {
    const tokens = await requestTokens({
      grant_type: "authorization_code",
      code,
      redirect_uri: REDIRECT_URI,
      code_verifier: pending.verifier,
    });
    forgetAccount();
    useAccountStore.setState({ tokens });
    const me = await callAccount<{ name: string }>("GET", "/me");
    useAccountStore.setState({ name: me.data.name });
    return "done";
  } catch {
    return "failed";
  }
}

export async function signOut() {
  // Without internet the session ends on the server later; here it ends now.
  await callAccount("POST", "/sign-out").catch(() => undefined);
  forgetAccount();
}
