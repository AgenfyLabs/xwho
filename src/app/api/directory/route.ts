import { withClaims } from "@/lib/qa/store";
import type { NextRequest } from "next/server";
import { directory, directoryParams, readDataset } from "@/lib/data";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const creators = await withClaims(readDataset().creators, params.get("accepting") === "1");
  return Response.json(directory(creators, directoryParams(params)), { headers: { "Cache-Control": "no-store" } });
}
