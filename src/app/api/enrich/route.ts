import { NextResponse } from "next/server";
import { findOwner } from "@/lib/owner";
import { geoRankings, scoreGeoGap } from "@/lib/geo";
import { buildLead } from "@/lib/lead";
import type { Business } from "@/lib/types";

export const maxDuration = 120; // owner triangulation does web calls per business

// Run an async mapper over items with bounded concurrency.
async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

// Sprint 2: owner triangulation. POST { businesses } -> [{ placeId, owner, reachScore }].
export async function POST(request: Request) {
  let body: { businesses?: Business[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }
  const businesses = body.businesses ?? [];
  if (!Array.isArray(businesses) || businesses.length === 0) {
    return NextResponse.json({ error: "businesses[] is required" }, { status: 400 });
  }

  const list = businesses.slice(0, 20);
  const { category, city } = list[0];

  try {
    // GEO rankings run ONCE per (category, city); owner triangulation runs per business.
    const [lists, owners] = await Promise.all([
      geoRankings(category, city),
      mapLimit(list, 5, async (b) => {
        const { owner, reachScore } = await findOwner(b);
        return { placeId: b.placeId, owner, reachScore };
      }),
    ]);

    const base = list.map((b, i) => ({
      business: b,
      owner: owners[i].owner,
      reachScore: owners[i].reachScore,
      geoGap: scoreGeoGap(b, lists),
    }));
    const leads = await mapLimit(base, 5, (x) => buildLead(x.business, x.owner, x.reachScore, x.geoGap));
    leads.sort((a, b) => b.priority - a.priority);
    return NextResponse.json({ leads });
  } catch (err) {
    const message = err instanceof Error ? err.message : "enrich failed";
    console.error("[/api/enrich]", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
