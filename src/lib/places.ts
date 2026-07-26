// Google Places API (New) client — Text Search.
// Docs: https://developers.google.com/maps/documentation/places/web-service/text-search
// Endpoint: POST https://places.googleapis.com/v1/places:searchText
// Auth: X-Goog-Api-Key header. Field mask REQUIRED via X-Goog-FieldMask.

import type { Business, SearchRequest } from "@/lib/types";

const SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";

// San Francisco proper bounding box (locationRestriction rectangle).
const SF_BBOX = {
  low: { latitude: 37.703, longitude: -122.527 },
  high: { latitude: 37.833, longitude: -122.353 },
} as const;

const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.websiteUri",
  "places.nationalPhoneNumber",
  "places.rating",
  "places.userRatingCount",
  "places.googleMapsUri",
  "places.primaryTypeDisplayName",
].join(",");

interface RawPlace {
  id: string;
  displayName?: { text: string };
  formattedAddress?: string;
  websiteUri?: string;
  nationalPhoneNumber?: string;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
}

interface SearchTextResponse {
  places?: RawPlace[];
  error?: { message?: string; status?: string };
}

function toBusiness(p: RawPlace, req: SearchRequest): Business {
  return {
    placeId: p.id,
    name: p.displayName?.text ?? "(unknown)",
    address: p.formattedAddress ?? "",
    website: p.websiteUri,
    phone: p.nationalPhoneNumber,
    rating: p.rating,
    reviewCount: p.userRatingCount,
    category: req.category,
    city: req.city,
  };
}

// Simple in-memory cache (US1.4). Keyed by normalized city|category|limit.
const cache = new Map<string, Business[]>();
const key = (r: SearchRequest) =>
  `${r.city.toLowerCase()}|${r.category.toLowerCase()}|${r.limit ?? 15}`;

/** Find local businesses via Places Text Search (New), restricted to SF. */
export async function searchBusinesses(req: SearchRequest): Promise<Business[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) throw new Error("GOOGLE_PLACES_API_KEY is not set");

  const cacheKey = key(req);
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const limit = Math.min(Math.max(req.limit ?? 15, 1), 20);
  const body = {
    textQuery: `${req.category} in ${req.city}`,
    pageSize: limit,
    locationRestriction: { rectangle: SF_BBOX },
  };

  const res = await fetch(SEARCH_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": FIELD_MASK,
    },
    body: JSON.stringify(body),
  });

  const data = (await res.json()) as SearchTextResponse;
  if (!res.ok) {
    throw new Error(
      `Places searchText failed (${res.status}): ${data.error?.message ?? "unknown error"}`,
    );
  }

  const businesses = (data.places ?? []).map((p) => toBusiness(p, req));
  cache.set(cacheKey, businesses);
  return businesses;
}
