import { FetchError, type FetchPage } from "@fw/core";

const API = "https://mm.fd-api.com/api/v5/orders/order_history";
// Match the web app's language: <html lang="my"> -> 3, otherwise English -> 1.
// (Observed in real requests: the MM web app sends language_id=3 for Burmese.)
function languageId(): number {
  return document.documentElement.lang.toLowerCase().startsWith("my") ? 3 : 1;
}

const JWT_RE = /ey[\w-]+\.ey[\w-]+\.[\w-]+/g;

function decodePayload(jwt: string): Record<string, unknown> | null {
  try {
    const b64 = jwt.split(".")[1]!.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(b64.padEnd(Math.ceil(b64.length / 4) * 4, "=")));
  } catch {
    return null;
  }
}

/** A customer token for the Foodpanda API: client "volo", customer scope, not expired. */
function isCustomerToken(jwt: string): boolean {
  const p = decodePayload(jwt);
  if (!p) return false;
  const exp = Number(p.expires ?? p.exp);
  const notExpired = Number.isFinite(exp) && exp * 1000 > Date.now();
  return notExpired && /API_CUSTOMER/.test(String(p.scope ?? "")) && p.client_id !== undefined;
}

/**
 * Find the logged-in user's bearer token. The web app keeps it in a readable cookie
 * (`token`) or web storage; we scan both and accept the first valid customer JWT.
 * The token never leaves this tab except as the Authorization header to Foodpanda's API.
 */
export function findToken(): string | null {
  const sources: string[] = [];
  for (const part of document.cookie.split(";")) {
    const [k = "", ...v] = part.trim().split("=");
    const value = decodeURIComponent(v.join("="));
    if (k === "token") sources.unshift(value);
    else sources.push(value);
  }
  for (const store of [localStorage, sessionStorage]) {
    try {
      for (let i = 0; i < store.length; i++) sources.push(store.getItem(store.key(i)!) ?? "");
    } catch {
      /* storage blocked */
    }
  }
  for (const s of sources) {
    for (const jwt of s.match(JWT_RE) ?? []) if (isCustomerToken(jwt)) return jwt;
  }
  return null;
}

export const fetchPage: FetchPage = async (offset, limit) => {
  const token = findToken();
  if (!token) throw new FetchError("AUTH_REQUIRED");

  const url = new URL(API);
  url.search = new URLSearchParams({
    include: "order_products,order_details",
    offset: String(offset),
    limit: String(limit),
    language_id: String(languageId()),
    item_replacement: "true",
  }).toString();

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { accept: "application/json", authorization: `Bearer ${token}`, "x-fp-api-key": "volo" },
    });
  } catch {
    throw new FetchError("NETWORK");
  }

  if (res.status === 401 || res.status === 403) throw new FetchError("AUTH_REQUIRED", res.status);
  if (res.status === 429) throw new FetchError("RATE_LIMITED", 429);
  if (!res.ok) throw new FetchError("SERVER", res.status);

  const json = (await res.json().catch(() => null)) as { data?: { items?: unknown; total_count?: unknown } } | null;
  const items = Array.isArray(json?.data?.items) ? json.data.items : [];
  const totalCount = Math.trunc(Number(json?.data?.total_count)) || 0;
  return { items, totalCount };
};
