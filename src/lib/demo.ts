// Pre-computed demo datasets (frozen at build) for an instant, always-impressive landing.
import coffee from "@/data/coffee-shops.json";
import tacos from "@/data/taco-spots.json";
import wine from "@/data/wine-bars.json";
import type { ScoredLead } from "@/lib/types";

type RawDemo = { category: string; city: string; generatedAt: string; leads: ScoredLead[] };

const RAW: Record<string, RawDemo> = {
  "coffee-shops": coffee as RawDemo,
  "taco-spots": tacos as RawDemo,
  "wine-bars": wine as RawDemo,
};

export interface Demo {
  slug: string;
  label: string;
  category: string;
  city: string;
  leads: ScoredLead[];
}

export const DEMOS: { slug: string; label: string }[] = [
  { slug: "coffee-shops", label: "Coffee shops" },
  { slug: "taco-spots", label: "Taco spots" },
  { slug: "wine-bars", label: "Wine bars" },
];

export function getDemo(slug: string): Demo | null {
  const raw = RAW[slug];
  const meta = DEMOS.find((d) => d.slug === slug);
  if (!raw || !meta) return null;
  return { slug, label: meta.label, category: raw.category, city: raw.city, leads: raw.leads };
}
