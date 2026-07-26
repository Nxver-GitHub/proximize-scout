import { NextResponse } from "next/server";
import { searchBusinesses } from "@/lib/places";
import { clientIp, rateLimit, prune } from "@/lib/rate-limit";
import type { SearchRequest } from "@/lib/types";

export async function GET(request: Request) {
  prune();
  const ip = clientIp(request);
  const rl = rateLimit(`search:${ip}`, 20, 10 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Rate limit reached — this is a demo. Try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } },
    );
  }

  const { searchParams } = new URL(request.url);
  const city = (searchParams.get("city") ?? "San Francisco").trim().slice(0, 60);
  const category = (searchParams.get("category") ?? "").trim().slice(0, 60);

  if (!category) {
    return NextResponse.json({ error: "A category is required." }, { status: 400 });
  }

  const req: SearchRequest = { city, category, limit: 15 };

  try {
    const businesses = await searchBusinesses(req);
    return NextResponse.json({ request: req, businesses, count: businesses.length });
  } catch (err) {
    console.error("[/api/search]", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Search failed. Please try again." }, { status: 502 });
  }
}
