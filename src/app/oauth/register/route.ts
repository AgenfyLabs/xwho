import { register, json } from "@/lib/agent/oauth";
import { configured } from "@/lib/qa/database";
import { missingOAuth } from "@/lib/x-oauth";

export async function POST(request: Request) {
  if (!configured() || missingOAuth().length) return json({ error: "temporarily_unavailable" }, 503);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return json({ error: "invalid_client_metadata" }, 400);
  const raw = await request.text();
  try {
    const client = raw.length < 16384 && register(JSON.parse(raw));
    if (client) return json(client, 201);
  } catch { /* No registration data is echoed. */ }
  return json({ error: "invalid_client_metadata" }, 400);
}
