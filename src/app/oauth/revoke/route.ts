import { authenticateClient, form, json } from "@/lib/agent/oauth";
import { revokeToken } from "@/lib/agent/grants";

export async function POST(request: Request) {
  try {
    const data = await form(request);
    const token = data?.get("token");
    if (!data || !token) return json({ error: "invalid_request" }, 400);
    const client = authenticateClient(request, data);
    if (!client) return json({ error: "invalid_client" }, 401);
    await revokeToken(client, token);
    return json({});
  } catch { return json({ error: "temporarily_unavailable" }, 503); }
}
