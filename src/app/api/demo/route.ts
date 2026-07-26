import { NextResponse } from "next/server";
import { getDemo } from "@/lib/demo";

// Serve a pre-computed demo dataset by slug (instant, no live API calls).
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug") ?? "";
  const demo = getDemo(slug);
  if (!demo) return NextResponse.json({ error: "unknown demo" }, { status: 404 });
  return NextResponse.json(demo);
}
