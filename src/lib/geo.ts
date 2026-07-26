// GEO gap: how invisible is a business when locals ask an AI engine?
// Runs 3 query variants ONCE per (category, city); matches all businesses against the results.

import OpenAI from "openai";
import type { Business, GeoGap } from "@/lib/types";

const MODEL = process.env.OPENAI_MODEL || "gpt-5.6";

function queryVariants(category: string, city: string): string[] {
  return [
    `best ${category} in ${city}`,
    `top ${category} in ${city} for locals`,
    `where do ${city} locals get the best ${category}`,
  ];
}

/** One ranked list from ChatGPT (web_search) for a single query. */
export interface RankedList {
  query: string;
  ranked: string[]; // business names, best first
}

function extractJsonArray(text: string): string[] {
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) return [];
  try {
    const arr = JSON.parse(match[0]);
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

async function rankOne(client: OpenAI, query: string): Promise<RankedList> {
  const prompt = `Using web search, list the top 10 places for: "${query}". Best first.
Return ONLY a JSON array of business names, e.g. ["Name One","Name Two"]. No commentary.`;
  try {
    const res = await client.responses.create({
      model: MODEL,
      tools: [{ type: "web_search" }],
      input: prompt,
    });
    return { query, ranked: extractJsonArray(res.output_text ?? "") };
  } catch (err) {
    console.error("[geo] rankOne failed:", err instanceof Error ? err.message : err);
    return { query, ranked: [] };
  }
}

/** Fetch all 3 ranked lists for a (category, city). Call once per search. */
export async function geoRankings(category: string, city: string): Promise<RankedList[]> {
  if (!process.env.OPENAI_API_KEY) return [];
  const client = new OpenAI();
  return Promise.all(queryVariants(category, city).map((q) => rankOne(client, q)));
}

// --- matching ---
const SUFFIX_WORDS = /\b(coffee|cafe|café|caf|roasters?|roastery|company|co|sf|the|bar|kitchen|house|shop|bakery|restaurant|and|&)\b/gi;
function core(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(SUFFIX_WORDS, " ").replace(/\s+/g, " ").trim();
}

function matchRank(business: Business, list: string[]): number | null {
  const bc = core(business.name);
  if (!bc) return null;
  for (let i = 0; i < list.length; i++) {
    const lc = core(list[i]);
    if (!lc) continue;
    if (lc === bc || lc.includes(bc) || bc.includes(lc)) return i + 1; // 1-based rank
  }
  return null;
}

/** Score one business's GEO gap against the ranked lists. */
export function scoreGeoGap(business: Business, lists: RankedList[]): GeoGap {
  const ranks = lists.map((l) => matchRank(business, l.ranked)).filter((r): r is number => r != null);
  const mentions = ranks.length;
  const bestRank = ranks.length ? Math.min(...ranks) : null;

  let score: number; // higher = more invisible = more need
  if (mentions === 0) score = 95;
  else {
    const rankBase = bestRank == null ? 75 : bestRank <= 3 ? 25 : bestRank <= 6 ? 50 : 70;
    score = Math.max(5, Math.min(90, rankBase - (mentions - 1) * 12));
  }

  return {
    engine: `openai:${MODEL}`,
    query: lists[0]?.query ?? `best ${business.category} in ${business.city}`,
    mentioned: mentions > 0,
    rank: bestRank,
    score,
    rawAnswer: JSON.stringify(lists.map((l) => ({ q: l.query, top: l.ranked.slice(0, 10) }))),
  };
}
