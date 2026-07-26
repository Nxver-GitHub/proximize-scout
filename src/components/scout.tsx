"use client";

import { useState } from "react";
import type { Business, ScoredLead } from "@/lib/types";
import { DEMOS, type Demo } from "@/lib/demo";
import { BusinessCard } from "@/components/business-card";

const CITY = "San Francisco";

export function Scout({ initial }: { initial: Demo }) {
  const [label, setLabel] = useState(initial.label);
  const [leads, setLeads] = useState<ScoredLead[]>(initial.leads);
  const [activeSlug, setActiveSlug] = useState<string | null>(initial.slug);
  const [custom, setCustom] = useState("");
  const [live, setLive] = useState<"idle" | "searching" | "scoring">("idle");
  const [error, setError] = useState("");

  async function loadDemo(slug: string, lbl: string) {
    setError("");
    setActiveSlug(slug);
    setLabel(lbl);
    try {
      const res = await fetch(`/api/demo?slug=${slug}`);
      const data = (await res.json()) as Demo;
      if (res.ok) setLeads(data.leads);
    } catch {
      setError("Could not load that demo.");
    }
  }

  async function runLive(e: React.FormEvent) {
    e.preventDefault();
    const category = custom.trim();
    if (!category || live !== "idle") return;
    setError("");
    setActiveSlug(null);
    setLabel(category);
    setLive("searching");
    try {
      const s = await fetch(`/api/search?category=${encodeURIComponent(category)}&city=${encodeURIComponent(CITY)}`);
      const sd = await s.json();
      if (!s.ok) throw new Error(sd.error ?? "Search failed");
      setLive("scoring");
      const e2 = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businesses: sd.businesses as Business[] }),
      });
      const ed = await e2.json();
      if (!e2.ok) throw new Error(ed.error ?? "Scoring failed");
      setLeads(ed.leads as ScoredLead[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Live scout failed");
    } finally {
      setLive("idle");
    }
  }

  const busy = live !== "idle";

  return (
    <div className="w-full">
      {/* Quick picks + live search */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {DEMOS.map((d) => (
          <button
            key={d.slug}
            onClick={() => loadDemo(d.slug, d.label)}
            disabled={busy}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors disabled:opacity-50 ${
              activeSlug === d.slug ? "border-ink bg-ink text-white" : "border-line bg-panel text-muted hover:border-ink hover:text-ink"
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <form onSubmit={runLive} className="mx-auto mt-3 flex max-w-md flex-col items-stretch gap-2 sm:flex-row sm:items-center">
        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="…or scout any category live (e.g. ramen, barbershops)"
          disabled={busy}
          className="min-w-0 flex-1 rounded-full border border-line bg-panel px-4 py-2.5 text-base text-ink outline-none placeholder:text-faint focus:border-ink disabled:opacity-50 sm:py-2 sm:text-sm"
        />
        <button
          type="submit"
          disabled={busy || !custom.trim()}
          className="shrink-0 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40 sm:py-2"
        >
          {live === "searching" ? "Finding…" : live === "scoring" ? "Scoring…" : "Scout live"}
        </button>
      </form>

      {error && <p className="mt-4 text-center text-sm text-accent">{error}</p>}
      {busy && (
        <p className="mt-4 text-center text-sm text-muted">
          Running the full pipeline live for “{label}” — owner triangulation + GEO checks take ~1–2 min…
        </p>
      )}

      {/* Results */}
      <div className="mt-10 text-left">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-sm text-muted">
            <span className="font-medium text-ink">{leads.length}</span> {label.toLowerCase()} in {CITY} · ranked by priority
          </h2>
          <span className="hidden font-mono text-xs text-faint sm:inline">tier · priority = ½ GEO gap + ½ reach</span>
        </div>
        <ul className="grid grid-cols-1 gap-3">
          {leads.map((lead, i) => (
            <BusinessCard key={lead.business.placeId} rank={i + 1} lead={lead} index={i} />
          ))}
        </ul>
      </div>
    </div>
  );
}
