import { NextRequest, NextResponse } from "next/server";
import { approve } from "@/lib/agent/grants";
import { authHeaders, beginConsent, consentCookie, form, issuer, json, readConsent } from "@/lib/agent/oauth";
import { configured } from "@/lib/qa/database";
import { sameOrigin } from "@/lib/write-request";
import { cookieOptions, missingOAuth, readSession, SESSION_COOKIE } from "@/lib/x-oauth";

export function GET(request: NextRequest) {
  if (!configured() || missingOAuth().length) return json({ error: "temporarily_unavailable" }, 503);
  const flow = beginConsent(request.nextUrl.searchParams);
  if (!flow) return json({ error: "invalid_request" }, 400);
  const res = NextResponse.redirect(issuer() + "/connect/" + flow.id, { status: 303, headers: authHeaders });
  res.cookies.set(consentCookie, flow.cookie, cookieOptions(600));
  return res;
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return json({ error: "invalid_request" }, 403);
  const user = readSession(request.cookies.get(SESSION_COOKIE)?.value);
  const body = await form(request);
  if (!body || !user || body.get("account") !== user.id) return json({ error: "access_denied" }, 403);
  const data = readConsent(request.cookies.get(consentCookie)?.value, body.get("id") ?? "");
  if (!data) return json({ error: "invalid_request" }, 400);
  const target = new URL(data.redirect);
  target.searchParams.set("state", data.state);
  if (body.get("action") === "approve") {
    try {
      const code = await approve(user.id, data);
      if (!code) return json({ error: "access_denied" }, 403);
      target.searchParams.set("code", code);
    } catch { return json({ error: "temporarily_unavailable" }, 503); }
  } else target.searchParams.set("error", "access_denied");
  const res = NextResponse.redirect(target, { status: 303, headers: authHeaders });
  res.cookies.set(consentCookie, "", cookieOptions(0));
  return res;
}
