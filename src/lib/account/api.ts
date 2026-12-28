import {
  forgetAccount,
  useAccountStore,
  type Tokens,
} from "@/store/accountStore";
import { API, CLIENT_ID } from "./addresses";

/** The account cannot be used any more: signed out, removed or banned. */
export class SignedOutError extends Error {}

const TIMEOUT = 15_000;
const EARLY = 60_000;

interface TokenAnswer {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

/** Trades a code or a refresh token for new tokens. */
export async function requestTokens(
  grant: Record<string, string>,
): Promise<Tokens> {
  const response = await fetch(`${API}/auth/oauth/token`, {
    method: "POST",
    body: new URLSearchParams({ client_id: CLIENT_ID, ...grant }),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  const answer = (await response.json()) as TokenAnswer & { error?: string };
  // Only this answer means signed out. Anything else may work later.
  if (answer.error === "invalid_grant") throw new SignedOutError();
  if (!response.ok) throw new Error(`token: ${response.status}`);
  return {
    access: answer.access_token,
    refresh: answer.refresh_token,
    accessEnds: Date.now() + answer.expires_in * 1000,
  };
}

// A refresh token works once, so only one tab may use it. The others wait, and
// then find the new tokens in the store.
async function freshAccess(refused?: string): Promise<string> {
  return await navigator.locks.request("launchtab-tokens", async () => {
    await useAccountStore.persist.rehydrate();
    const { tokens } = useAccountStore.getState();
    if (!tokens) throw new SignedOutError();
    const isGood =
      tokens.access !== refused && tokens.accessEnds - EARLY > Date.now();
    if (isGood) return tokens.access;
    const next = await requestTokens({
      grant_type: "refresh_token",
      refresh_token: tokens.refresh,
    });
    useAccountStore.setState({ tokens: next });
    return next.access;
  });
}

export interface Answer<Data> {
  status: number;
  data: Data;
}

/** Calls LaunchTab's part of the AbabilX API as the signed-in person. */
export async function callAccount<Data>(
  method: "GET" | "PUT" | "POST",
  path: string,
  body?: unknown,
): Promise<Answer<Data>> {
  const send = (access: string) =>
    fetch(`${API}/launchtab/v1${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${access}`,
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT),
    });

  try {
    const access = await freshAccess();
    let response = await send(access);
    if (response.status === 401) {
      response = await send(await freshAccess(access));
      if (response.status === 401) throw new SignedOutError();
    }
    const answer = (await response.json()) as { data: Data };
    return { status: response.status, data: answer.data };
  } catch (error) {
    if (error instanceof SignedOutError) forgetAccount();
    throw error;
  }
}
