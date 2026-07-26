# Security

Proximize Scout is a public demo. It exposes expensive third-party APIs (Google Places,
OpenAI), so it is hardened accordingly.

## Controls in place

- **Rate limiting** (per client IP, in-memory):
  - `GET /api/search` — 20 requests / 10 min
  - `POST /api/enrich` — 4 requests / 10 min (the expensive pipeline)
  - `GET /api/demo` — 60 requests / min (static, cached data)
  - Plus a global **circuit breaker** on live enrichment (`ENRICH_LIFETIME_CAP`, default 300)
    so a determined abuser cannot run up an unbounded bill.
- **SSRF protection** — the website scraper validates every URL and redirect hop, blocking
  `localhost`, private ranges, link-local/cloud-metadata (`169.254.*`), IPv6 literals, and
  non-`http(s)` schemes. Client-supplied `website` fields are re-validated server-side.
- **Input validation** — `/api/enrich` sanitizes and length-caps every field, caps the live
  batch to 8 businesses, and drops forged/unsafe URLs. Query params are length-capped.
- **Security headers** — CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy`, `Permissions-Policy` (see `next.config.ts`).
- **Prompt-injection posture** — business/owner data is passed to models as untrusted data;
  scraped page text is never fed to an LLM (only regex-parsed for email/Instagram).
- **Generic error messages** — internal details are logged server-side only, never returned.
- **Secrets** — API keys live only in environment variables (`GOOGLE_PLACES_API_KEY`,
  `OPENAI_API_KEY`); `.env.local` is git-ignored and no secret is committed.

## Notes / limitations (demo scope)

- Rate limiting is in-memory (per serverless instance). For production, back it with a shared
  store (e.g., Upstash Redis / `@upstash/ratelimit`).
- The SSRF guard is hostname-based; the strongest hardening is to re-fetch each website from
  Google Places by `placeId` server-side rather than trusting client-supplied URLs.
- Displayed owner names/contacts come from public sources (business sites, public web search)
  and are shown with an evidence link; unverifiable names are withheld.

## Reporting

Found something? Open an issue on the repository.
