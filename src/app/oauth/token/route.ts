import { allowedScope, authenticateClient, form, json, resource } from "@/lib/agent/oauth";
import { issue } from "@/lib/agent/grants";

export async function POST(request: Request) {
  try {
    const data = await form(request);
    if (!data) return json({ error: "invalid_request" }, 400);
    const client = authenticateClient(request, data);
    if (!client) return json({ error: "invalid_client" }, 401);
    if (data.has("resource") && data.get("resource") !== resource()) return json({ error: "invalid_target" }, 400);
    if (!allowedScope(data.get("scope"))) return json({ error: "invalid_scope" }, 400);
    const token = await issue(client, data);
    return token ? json(token) : json({ error: "invalid_grant" }, 400);
  } catch { return json({ error: "temporarily_unavailable" }, 503); }
}
