import { NextResponse } from "next/server";
import { findOwner } from "@/lib/owner";
import { geoRankings, scoreGeoGap } from "@/lib/geo";
import { buildLead } from "@/lib/lead";
import { isSafePublicUrl } from "@/lib/scrape";
import { clientIp, rateLimit, enrichBudget, prune } from "@/lib/rate-limit";
import type { Business } from "@/lib/types";

export const maxDuration = 120;

// Live enrichment is expensive (many LLM/web calls) — keep the live batch small.
const LIVE_CAP = 8;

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

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

// Only trust fields we need, cap lengths, and drop unsafe/forged website URLs (SSRF).
function sanitize(raw: unknown): Business | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const placeId = str(r.placeId, 200);
  const name = str(r.name, 120);
  if (!placeId || !name) return null;
  const website = typeof r.website === "string" && isSafePublicUrl(r.website) ? r.website : undefined;
  return {
    placeId,
    name,
    address: str(r.address, 200),
    website,
    phone: str(r.phone, 40) || undefined,
    rating: typeof r.rating === "number" ? r.rating : undefined,
    reviewCount: typeof r.reviewCount === "number" ? r.reviewCount : undefined,
    category: str(r.category, 60) || "businesses",
    city: str(r.city, 60) || "San Francisco",
  };
}

export async function POST(request: Request) {
  prune();
  const ip = clientIp(request);
  const rl = rateLimit(`enrich:${ip}`, 4, 10 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Rate limit reached — this is a demo. Try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } },
    );
  }
  if (!enrichBudget().ok) {
    return NextResponse.json({ error: "Live demo capacity reached for now." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const rawList = (body as { businesses?: unknown })?.businesses;
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return NextResponse.json({ error: "No businesses provided." }, { status: 400 });
  }

  const list = rawList
    .slice(0, LIVE_CAP)
    .map(sanitize)
    .filter((b): b is Business => b !== null);
  if (list.length === 0) {
    return NextResponse.json({ error: "No valid businesses provided." }, { status: 400 });
  }

  const { category, city } = list[0];

  try {
    const [lists, owners] = await Promise.all([
      geoRankings(category, city),
      mapLimit(list, 5, async (b) => {
        const { owner, reachScore } = await findOwner(b);
        return { owner, reachScore };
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
    console.error("[/api/enrich]", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Enrichment failed. Please try again." }, { status: 502 });
  }
}
