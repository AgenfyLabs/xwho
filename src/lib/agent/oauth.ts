import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { appOrigin } from "../x-oauth";
import { siteOrigin } from "../seo";
import { privateHeaders } from "../qa/http";

export const issuer = () => process.env.NEXT_PUBLIC_APP_URL ? appOrigin() : siteOrigin;
export const resource = () => issuer() + "/api/mcp/ask";
export const scope = "questions:prepare answers:read";
export const consentCookie = "xwho_agent_consent";
export const accessTTL = 3600;
export const hash = (text: string) => createHash("sha256").update(text).digest("base64url");
export const opaque = () => randomBytes(32).toString("base64url");
export const authHeaders = { ...privateHeaders, "Referrer-Policy": "no-referrer", Pragma: "no-cache" };
export const json = (value: object, status = 200) => Response.json(value, { status, headers: authHeaders });

export function metadata() {
  return {
    issuer: issuer(), authorization_endpoint: issuer() + "/oauth/authorize",
    registration_endpoint: issuer() + "/oauth/register", token_endpoint: issuer() + "/oauth/token",
    revocation_endpoint: issuer() + "/oauth/revoke", scopes_supported: scope.split(" "),
    response_types_supported: ["code"], grant_types_supported: ["authorization_code", "refresh_token"],
    token_endpoint_auth_methods_supported: ["none", "client_secret_post", "client_secret_basic"],
    code_challenge_methods_supported: ["S256"],
  };
}

function mac(kind: string, value: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) throw new Error("OAuth unavailable");
  return createHmac("sha256", secret).update("xwho-agent:" + kind + ":" + value).digest("base64url");
}
const equal = (a: string, b: string) => Buffer.byteLength(a) === Buffer.byteLength(b)
  && timingSafeEqual(Buffer.from(a), Buffer.from(b));

function pack(kind: string, data: unknown) {
  const body = Buffer.from(JSON.stringify(data)).toString("base64url");
  return body + "." + mac(kind, body);
}
function unpack(kind: string, token: string): unknown {
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined || !equal(mac(kind, body), signature)) return null;
  try { return JSON.parse(Buffer.from(body, "base64url").toString()); } catch { return null; }
}

const grokCallbacks = ["grok.com", "www.grok.com"].flatMap(host => ["", "/"].map(
  suffix => "https://" + host + "/connectors-oauth-exchange-code" + suffix,
));

// Never follow registration-supplied URLs. Display the actual callback host, not a user-provided name.
export function callbackLabel(uri: string) {
  let url: URL;
  try { url = new URL(uri); } catch { return null; }
  if (uri.length > 400 || url.username || url.password || uri.includes("#") || url.search || url.href !== uri) return null;
  if (uri === "https://claude.ai/api/mcp/auth_callback" || uri === "https://claude.com/api/mcp/auth_callback") return "Claude";
  if (uri === "https://www.cursor.com/agents/mcp/oauth/callback") return "Grok Build / Cursor";
  if (grokCallbacks.includes(uri)) return "Grok";
  if (url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) &&
    url.port && /^\/(?:oauth\/)?callback\/?$/.test(url.pathname)) return "本机 MCP 客户端";
  return null;
}

const method = z.enum(["none", "client_secret_basic", "client_secret_post"]);
const registration = z.object({
  redirect_uris: z.array(z.string().min(1).max(400)).min(1).max(8),
  token_endpoint_auth_method: method.default("none"),
});
const client = z.object({ method, redirects: z.array(z.string()) });
// Some Grok web clients require a pre-registered public client ID. PKCE remains mandatory.
function clientInfo(id: string) {
  return client.safeParse(id === "xwho-grok"
    ? { method: "none", redirects: grokCallbacks.map(hash) }
    : unpack("client", id));
}
export function register(body: unknown) {
  const parsed = registration.safeParse(body);
  if (!parsed.success || !parsed.data.redirect_uris.every(callbackLabel)) return null;
  const { redirect_uris, token_endpoint_auth_method: auth } = parsed.data;
  // The signed registration binds exact callback URIs without an unauthenticated database write.
  const client_id = pack("client", { nonce: opaque(), method: auth, redirects: redirect_uris.map(hash) });
  return {
    client_id, redirect_uris, token_endpoint_auth_method: auth,
    grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], scope,
    ...(auth === "none" ? {} : { client_secret: mac("client-secret", client_id), client_secret_expires_at: 0 }),
  };
}
export function authenticateClient(request: Request, data: URLSearchParams) {
  const auth = request.headers.get("authorization");
  let id = data.get("client_id") ?? "";
  let secret = data.get("client_secret") ?? "";
  if (auth) {
    if (!auth.startsWith("Basic ") || secret) return null;
    const pair = Buffer.from(auth.slice(6), "base64").toString().split(":");
    if (pair.length !== 2 || (id && pair[0] !== id)) return null;
    [id, secret] = pair;
  }
  const parsed = clientInfo(id);
  if (!parsed.success) return null;
  if (parsed.data.method === "none") return !auth && !secret ? id : null;
  if ((parsed.data.method === "client_secret_basic") !== Boolean(auth)) return null;
  return equal(mac("client-secret", id), secret) ? id : null;
}

const consent = z.object({
  id: z.uuid(), exp: z.number(), clientId: z.string(), label: z.string(), redirect: z.string(),
  challenge: z.string(), state: z.string(),
});
export type Consent = z.infer<typeof consent>;
export function unique(data: URLSearchParams) {
  return new Set(data.keys()).size === data.size;
}
export function allowedScope(value: string | null) {
  return !value || value.split(" ").sort().join(" ") === scope.split(" ").sort().join(" ");
}
export function beginConsent(params: URLSearchParams) {
  const clientId = params.get("client_id") || "";
  const redirect = params.get("redirect_uri") || "";
  const challenge = params.get("code_challenge") || "";
  const state = params.get("state") || "";
  const label = callbackLabel(redirect);
  const parsed = clientInfo(clientId);
  if (!unique(params) || !label || !parsed.success || !parsed.data.redirects.includes(hash(redirect)) ||
      params.get("response_type") !== "code" || params.get("code_challenge_method") !== "S256" ||
      !/^[\w-]{43}$/.test(challenge) || !state || Buffer.byteLength(state) > 1200 ||
      !allowedScope(params.get("scope")) || (params.has("resource") && params.get("resource") !== resource())) return null;
  const data: Consent = {
    id: crypto.randomUUID(), exp: Date.now() + 600000, clientId, redirect, challenge, state, label,
  };
  const cookie = pack("consent", data);
  return cookie.length <= 3700 ? { id: data.id, cookie } : null;
}
export function readConsent(value: string | undefined, id: string) {
  const parsed = consent.safeParse(unpack("consent", value ?? ""));
  return parsed.success && parsed.data.id === id && parsed.data.exp > Date.now() ? parsed.data : null;
}

export async function form(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0]?.trim() !== "application/x-www-form-urlencoded") return null;
  const text = await request.text();
  if (text.length > 8192) return null;
  const data = new URLSearchParams(text);
  return unique(data) ? data : null;
}
