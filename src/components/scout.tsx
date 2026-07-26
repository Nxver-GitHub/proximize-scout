"use client";

import { useState } from "react";
import type { Business, GeoGap, Owner } from "@/lib/types";
import { BusinessCard } from "@/components/business-card";

interface SearchResult {
  businesses: Business[];
  count: number;
}
interface OwnerEntry {
  placeId: string;
  owner: Owner;
  reachScore: number;
  geoGap?: GeoGap;
}

export function Scout() {
  const [city] = useState("San Francisco");
  const [category, setCategory] = useState("coffee shops");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [owners, setOwners] = useState<Record<string, OwnerEntry>>({});
  const [enriching, setEnriching] = useState(false);
  const [error, setError] = useState<string>("");

  async function enrich(businesses: Business[]) {
    setEnriching(true);
    try {
      const res = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businesses }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.owners)) {
        const map: Record<string, OwnerEntry> = {};
        for (const o of data.owners as OwnerEntry[]) map[o.placeId] = o;
        setOwners(map);
      }
    } catch {
      // Owner enrichment is best-effort; the business list still stands.
    } finally {
      setEnriching(false);
    }
  }

  async function runSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!category.trim()) return;
    setStatus("loading");
    setError("");
    setOwners({});
    try {
      const params = new URLSearchParams({ city, category });
      const res = await fetch(`/api/search?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Search failed");
      setResult(data as SearchResult);
      setStatus("done");
      void enrich((data as SearchResult).businesses);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
      setStatus("error");
    }
  }

  return (
    <div className="w-full">
      <form className="flex flex-col gap-2 sm:flex-row" onSubmit={runSearch}>
        <input
          aria-label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="coffee shops, taco spots, wine bars…"
          className="flex-1 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-900"
        />
        <div className="flex items-center rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm text-neutral-500">
          {city}
        </div>
        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700 disabled:opacity-60"
        >
          {status === "loading" ? "Scouting…" : "Scout"}
        </button>
      </form>

      {status === "error" && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-left text-sm text-red-700">{error}</p>
      )}

      {status === "done" && result && (
        <div className="mt-8 text-left">
          <p className="mb-3 text-sm text-neutral-500">
            {result.count} {category} found in {city}.
            {enriching && <span className="text-neutral-400"> · finding owners…</span>}
          </p>
          <ul className="space-y-3">
            {result.businesses.map((b, i) => (
              <BusinessCard
                key={b.placeId}
                business={b}
                rank={i + 1}
                owner={owners[b.placeId]?.owner}
                reachScore={owners[b.placeId]?.reachScore}
                geoGap={owners[b.placeId]?.geoGap}
                enriching={enriching}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
