# Proximize Scout

**Prospecting for the physical world.** A GTM engine that finds the owner LinkedIn can't reach —
and scores which local businesses most need to be found in AI search.

> There's no "Head of RevOps at Tony's Tacos." Modern GTM tooling assumes your buyer has a
> LinkedIn title and a corporate domain. Local SMB owners don't. Scout is the prospecting engine
> for Main Street: it triangulates the actual decision-maker from signals LinkedIn never has, and
> quantifies each business's AI-search invisibility — the exact, provable reason they need GEO.

Built as a core feature of **[Proximize](https://proximize.example)**, a GEO (Generative Engine
Optimization) agency for local businesses. Demo scoped to **San Francisco** restaurants/cafes,
taco spots, and wine bars.

## What it does — the pipeline

For a city + category, Scout runs **Find → Owner → GEO → Reach** per business:

1. **Find** — local businesses via the Google Places API (New), restricted to an SF bounding box.
2. **Owner triangulation** — reconciles a **website scrape** + **Instagram handle** + an **OpenAI
   `web_search`** lookup into a best-guess owner and a reachable channel (directness-to-owner
   priority: personal email → IG DM → phone → form). **Evidence-gated**: an owner name is withheld
   unless it carries a real source URL — no fabricated contacts.
3. **GEO gap** — asks ChatGPT (via `web_search`) three "best {category} in SF" variants, then
   fuzzy-matches each business against the ranked answers. Not mentioned = **high gap = high need**.
   The actual AI answer is kept as on-card evidence.
4. **Reach + prioritize** — `priority = 0.5·geoGap + 0.5·reach` → tiers A/B/C, plus a channel-aware
   **drafted opener** that cites the specific competitors they're missing next to.

## Why it's interesting

- Targets a segment the **entire modern GTM stack ignores** (no LinkedIn, no corporate domain).
- **Evidence trail + honesty layer** throughout: withheld unconfirmed owners, "already AI-visible"
  demotions, source links on every claim.
- The GEO query runs **once per (category, city)** — all businesses are scored against one ranked
  answer, so it's cheap and fast.

## Stack

- **Next.js 16** (App Router, React 19) · TypeScript (strict) · Tailwind v4
- **Google Places API (New)** — `places:searchText`
- **OpenAI Responses API** + built-in `web_search` tool
- Deployed on **Vercel**

## Run locally

```bash
cp .env.local.example .env.local   # add GOOGLE_PLACES_API_KEY + OPENAI_API_KEY
npm install
npm run dev                        # http://localhost:3000
```

The landing serves **pre-computed** SF datasets (instant); the "Scout live" box runs the full
pipeline on any category on demand (~1–2 min).

## Structure

```
src/lib/places.ts   Google Places (New) client
src/lib/scrape.ts   first-party website signal scraping
src/lib/owner.ts    owner triangulation + evidence gate
src/lib/geo.ts      GEO-gap scoring (3 query variants, fuzzy match)
src/lib/lead.ts     priority + tier + drafted opener
src/app/api/*       search · enrich · demo
src/data/*.json     pre-computed demo datasets
```

Built by **Surya Pugazhenthi** for the AlphaForge GTME assignment (Part 2).
