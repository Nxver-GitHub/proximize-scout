// Core domain types for Proximize Scout.
// Pipeline: Find (Places) -> Enrich (owner triangulation) -> Score (GEO gap) -> Prioritize/Reach.

export type Confidence = "high" | "medium" | "low";

/** A local business found via Google Places (New). */
export interface Business {
  placeId: string;
  name: string;
  address: string;
  website?: string;
  phone?: string;
  rating?: number;
  reviewCount?: number;
  instagram?: string;
  /** Category we searched with, e.g. "coffee shop". */
  category: string;
  /** City we searched in, e.g. "San Francisco". */
  city: string;
}

/** One evidence-bearing signal that helps identify/reach the owner. */
export type OwnerSignalSource =
  | "places_review_reply"
  | "website"
  | "instagram"
  | "phone";

export interface OwnerSignal {
  source: OwnerSignalSource;
  /** What the signal yielded (a name, an email, a handle, etc.). */
  value: string;
  confidence: Confidence;
  /** Where it came from (URL or short provenance string) — the evidence trail. */
  evidence: string;
}

/** The best-guess decision-maker + how to reach them. */
export interface Owner {
  name?: string;
  /** Best reachable channel derived from the signals. */
  channel?: {
    kind: "instagram" | "email" | "phone" | "website_form";
    value: string;
  };
  signals: OwnerSignal[];
  confidence: Confidence;
}

/** Result of asking an AI engine "best {category} in {city}". */
export interface GeoGap {
  engine: string; // e.g. "openai:gpt-5.6"
  query: string;
  mentioned: boolean;
  /** 1-based rank in the AI answer if mentioned, else null. */
  rank: number | null;
  /** 0-100, higher = more invisible = more need for GEO. */
  score: number;
  /** The raw AI answer, kept as evidence. */
  rawAnswer: string;
}

/** A fully scored, prioritized lead ready for outreach. */
export interface ScoredLead {
  business: Business;
  owner: Owner;
  /** 0-100, how findable/contactable the owner is. */
  reachScore: number;
  geoGap: GeoGap;
  /** 0-100 composite; priority = 0.5*geoGap.score + 0.5*reachScore. */
  priority: number;
  tier: "A" | "B" | "C";
  /** Personalized opener citing the specific GEO gap + channel. */
  draftedOpener: string;
  /** Honesty layer: caveats, low-confidence flags, "verify before send" notes. */
  notes: string[];
}

export interface SearchRequest {
  city: string;
  category: string;
  limit?: number;
}

export interface SearchResponse {
  request: SearchRequest;
  leads: ScoredLead[];
  cached: boolean;
  generatedAt: string;
}
