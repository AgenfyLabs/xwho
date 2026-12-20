import type { NextRequest } from "next/server";
import { mutate } from "@/lib/qa/http";

export function POST(request: NextRequest) {
  return mutate(request, "claim");
}
