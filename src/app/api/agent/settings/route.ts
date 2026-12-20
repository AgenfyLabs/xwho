import type { NextRequest } from "next/server";
import { action } from "@/lib/agent/actions";

export function POST(request: NextRequest) {
  return action(request, "settings");
}
