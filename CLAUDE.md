# Proximize Scout — Project Guide (CLAUDE.md)

Prospecting engine for the physical world. Finds the **owner + a reachable channel** for local
SMBs where LinkedIn has nothing, and scores each business's **GEO gap** (AI-search invisibility).
Demo: **restaurants/cafes in San Francisco**. Submission = the live Vercel URL (AlphaForge Part 2).

> Narrative: "There's no 'Head of RevOps at Tony's Tacos.' So I built the prospecting engine for
> Main Street." Credence's signal-triangulation DNA applied to a segment the GTM stack ignores.

---

## ⚠️ Documentation mandate (read before ANY integration work)
Before implementing against any service/SDK below, **fetch the latest docs** via the
`oz` skill or `context7` MCP (`resolve-library-id` → `get-library-docs`/`query-docs`) — the
stack churns. Do NOT code integrations from memory. Canonical docs:
- **Next.js 16** — https://nextjs.org/docs/app  (App Router, React 19.2, Turbopack default)
- **Google Places API (New)** — https://developers.google.com/maps/documentation/places/web-service/text-search
  and /place-details ; endpoints `POST https://places.googleapis.com/v1/places:searchText`,
  `GET https://places.googleapis.com/v1/places/{PLACE_ID}` ; headers `X-Goog-Api-Key`,
  `X-Goog-FieldMask` (field mask REQUIRED — no default fields).
- **OpenAI Responses API** — https://developers.openai.com/api/docs ; `openai` node SDK;
  use the built-in **web_search** tool for the GEO check (models: GPT-5.6 family).
- **Vercel** — Node 24, Fluid Compute (default), deploy via `vercel` CLI or git. AI Gateway +
  AI SDK v6 are alternatives for LLM calls; we use the OpenAI SDK directly for web_search.
- **shadcn/ui** + **Tailwind** — component + styling layer.

## Tech stack (pin at scaffold time; verify latest per mandate)
- Next.js 16.2.x (App Router, TS) · React 19.2 · Tailwind · shadcn/ui
- API routes (Node/Fluid Compute) for Places + OpenAI
- `openai` SDK (Responses API + web_search) · Google Places API (New) via fetch
- Deploy: Vercel

## Conventions
Follow the user's global rules (`~/.claude/rules`): immutability, small focused files
(200–400 lines), explicit error handling, validate all external data (Places/LLM responses are
untrusted), no hardcoded secrets. TDD where it pays (scoring + parsing logic). TypeScript strict.

## Env (gitignored `.env.local`)
`GOOGLE_PLACES_API_KEY=`  ·  `OPENAI_API_KEY=`

## Commands
`npm run dev` · `npm run build` · `npm run lint` · `vercel` (deploy)

## Domain types (core)
`Business` (placeId, name, address, website, phone, rating, reviewCount) ·
`OwnerSignal` (source: places_review_reply|website|instagram, value, confidence, evidenceUrl) ·
`GeoGap` (engine, query, mentioned, rank, score, rawAnswer) ·
`ScoredLead` (business, owner, channel, reachScore, geoGap, priority, tier, draftedOpener, notes)

---

# Release Plan — Sprints & User Stories

Each story: **As a … I want … so that …** + acceptance criteria (AC). Grill each sprint's
specifics before building it.

## Sprint 0 — Scaffold & Foundation
- **0.1** As a dev, I scaffold Next.js 16 (App Router, TS, Tailwind) in `part2-proximize-scout/`.
  AC: `npm run dev` serves a landing page.
- **0.2** shadcn/ui + editorial dark/light theme + base layout shell. AC: themed shell renders, theme-aware.
- **0.3** Env config + Vercel project; deploy skeleton. AC: `.env.local` loads; public Vercel URL live.
- **0.4** Domain TS types + folder structure (`lib/`, `app/api/`, `components/`). AC: types compile, strict TS.

## Sprint 1 — Find (Google Places New)
- **1.1** As a user, I enter city + category and get local businesses. AC: `/api/search` → `places:searchText`
  with locationBias (SF) + field mask → returns name, placeId, address, website, phone, rating, reviewCount.
- **1.2** Place Details (New) per result (reviews incl. owner replies, editorial summary, links). AC: field-masked details fetched.
- **1.3** Render results as editorial cards. AC: SF restaurants list renders.
- **1.4** Cache Places responses (avoid duplicate spend). AC: repeat queries served from cache.

## Sprint 2 — Enrich / Owner Triangulation
- **2.1** Extract owner name from Google review **replies** via LLM. AC: name + evidence where owner signs replies.
- **2.2** Scrape the business's OWN website for owner/email/about (first-party only). AC: email/owner pulled where present.
- **2.3** Derive Instagram handle from Places/site links (link, not IG scraping). AC: handle captured when linked.
- **2.4** Reachability score + evidence trail + confidence. AC: each business gets reachScore + which signals found the owner.

## Sprint 3 — Score (GEO Gap)
- **3.1** Query OpenAI Responses API + **web_search**: "best {category} in {city}". AC: raw AI answer stored as evidence.
- **3.2** Detect mention/rank of the business → geoGap.score (absent = high gap = high need). AC: correct scoring on knowns.
- **3.3** Pluggable `geoEngines[]` (openai now; perplexity/gemini later). AC: adding an engine = config change only.

## Sprint 4 — Reach + Prioritize
- **4.1** priority = 0.5·geoGap + 0.5·reach → ranked, tiered list. AC: sorted A/B/C.
- **4.2** Draft a personalized opener citing the specific GEO gap + channel. AC: grounded opener per business.
- **4.3** Honesty layer: no fabricated contact; flag low-confidence owners. AC: flagged, evidence shown.

## Sprint 5 — Cached Demo + Live Mode + Ship
- **5.1** Pre-compute + freeze the SF-restaurants demo dataset (JSON). AC: landing loads instantly from cache.
- **5.2** Live "run your own city/category" mode. AC: live query works for small N.
- **5.3** Editorial polish — score bars, GEO-answer reveal, evidence trail, copy-opener. AC: great in light + dark.
- **5.4** Deploy to Vercel + README (narrative) + Loom. AC: public URL live and impressive on cold open.

## Definition of done (submission)
Landing shows SF restaurants ranked by need, each with owner + real reachable channel + evidence
trail + GEO-gap (with the actual AI answer) + a sharp drafted opener; live mode works; deployed URL.
