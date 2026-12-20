import type { NextRequest } from "next/server";
import { mutate } from "@/lib/qa/http";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return mutate(request, "answer", (await params).id);
}
