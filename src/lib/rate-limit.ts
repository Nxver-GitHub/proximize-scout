// Lightweight in-memory rate limiting + a global spend circuit-breaker.
//
// NOTE: in-memory state is per-serverless-instance, so on Vercel this is
// best-effort (multiple instances, resets on cold start). For a public demo it
// meaningfully raises the bar against abuse of the expensive LLM/Places endpoints.
// For hardened production, back this with Upstash Redis (@upstash/ratelimit).

interface Bucket {
  count: number;
  reset: number;
}

const buckets = new Map<string, Bucket>();

// Circuit breaker: hard cap on expensive enrich runs per instance lifetime,
// so a determined abuser can't run up an unbounded bill.
let enrichRuns = 0;
const ENRICH_LIFETIME_CAP = Number(process.env.ENRICH_LIFETIME_CAP ?? 300);

export function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export interface RateResult {
  ok: boolean;
  retryAfter: number; // seconds
}

/** Fixed-window limiter. `key` should include the route + client IP. */
export function rateLimit(key: string, max: number, windowMs: number): RateResult {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  if (b.count >= max) return { ok: false, retryAfter: Math.ceil((b.reset - now) / 1000) };
  b.count += 1;
  return { ok: true, retryAfter: 0 };
}

/** Global circuit breaker for the expensive enrich pipeline. */
export function enrichBudget(): { ok: boolean } {
  if (enrichRuns >= ENRICH_LIFETIME_CAP) return { ok: false };
  enrichRuns += 1;
  return { ok: true };
}

// Opportunistic prune so the map can't grow unbounded.
export function prune(): void {
  if (buckets.size < 5000) return;
  const now = Date.now();
  for (const [k, b] of buckets) if (now > b.reset) buckets.delete(k);
}
