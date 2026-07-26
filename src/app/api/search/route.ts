import { NextResponse } from "next/server";
import { searchBusinesses } from "@/lib/places";
import type { SearchRequest } from "@/lib/types";

// Sprint 1: Find. Returns businesses only; owner + GEO scoring land in later sprints.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = (searchParams.get("city") ?? "San Francisco").trim();
  const category = (searchParams.get("category") ?? "").trim();
  const limitRaw = Number(searchParams.get("limit"));
  const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? limitRaw : 15;

  if (!category) {
    return NextResponse.json({ error: "category is required" }, { status: 400 });
  }

  const req: SearchRequest = { city, category, limit };

  try {
    const businesses = await searchBusinesses(req);
    return NextResponse.json({ request: req, businesses, count: businesses.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "search failed";
    // Surface a clean error; log detail server-side.
    console.error("[/api/search]", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
