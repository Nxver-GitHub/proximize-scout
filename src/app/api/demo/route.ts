import { NextResponse } from "next/server";
import { getDemo } from "@/lib/demo";
import { clientIp, rateLimit } from "@/lib/rate-limit";

// Serve a pre-computed demo dataset by slug (instant, no live API calls).
export async function GET(request: Request) {
  const rl = rateLimit(`demo:${clientIp(request)}`, 60, 60 * 1000);
  if (!rl.ok) return NextResponse.json({ error: "Slow down a moment." }, { status: 429 });

  const slug = new URL(request.url).searchParams.get("slug") ?? "";
  const demo = getDemo(slug);
  if (!demo) return NextResponse.json({ error: "Unknown demo." }, { status: 404 });
  return NextResponse.json(demo);
}
