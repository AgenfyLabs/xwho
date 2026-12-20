import { metadata } from "@/lib/agent/oauth";
export function GET() {
  return Response.json(metadata(), { headers: { "Access-Control-Allow-Origin": "*" } });
}
