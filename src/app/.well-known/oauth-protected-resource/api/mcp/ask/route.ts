import { issuer, resource, scope } from "@/lib/agent/oauth";
export function GET() {
  return Response.json({ resource: resource(), authorization_servers: [issuer()], scopes_supported: scope.split(" "),
    bearer_methods_supported: ["header"], resource_name: "XWho · Ask a human" },
  { headers: { "Access-Control-Allow-Origin": "*" } });
}
