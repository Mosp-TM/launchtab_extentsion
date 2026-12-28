// The helper (helper/) serves this page and passes calls under API on to
// AbabilX. Loaded in Chrome as an extension it has no fixed way back from the sign-in page, so
// it offers no account (ababilx/ACCOUNT_WALLET.md 1f).
const HELPER = "http://127.0.0.1:47823";

export const CLIENT_ID = "ababilx-launchtab";
export const REDIRECT_URI = `${HELPER}/oauth`;
export const API = "/ababilx";
// build.sh sets this only for a test build against a server on this computer.
export const SIGN_IN_SITE: string =
  import.meta.env.VITE_ABABILX_SITE ?? "https://www.ababilx.com";

export const canSignIn = () => window.location.origin === HELPER;
