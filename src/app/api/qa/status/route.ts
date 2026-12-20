import type { NextRequest } from "next/server";
import { readDataset } from "@/lib/data";
import { configured } from "@/lib/qa/database";
import { privateHeaders } from "@/lib/qa/http";
import { qaStore } from "@/lib/qa/store";
import { missingOAuth, readSession, SESSION_COOKIE } from "@/lib/x-oauth";

export async function GET(request: NextRequest) {
  const owner = readSession(request.cookies.get(SESSION_COOKIE)?.value);
  try {
    const available = configured() && !missingOAuth().length;
    const creators = available ? readDataset().creators : [];
    const hidden = owner && creators.some(c => c.x_user_id === owner.id && c.claim_status === "hidden");
    const claims = available && !hidden ? await qaStore(creators).claims() : {};
    return Response.json({ available: available && !hidden, claims, accountId: hidden ? null : owner?.id ?? null },
      { headers: privateHeaders });
  } catch {
    return Response.json({ available: false, claims: {}, accountId: null }, { status: 503, headers: privateHeaders });
  }
}
