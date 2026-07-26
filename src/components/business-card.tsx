"use client";

import { useState } from "react";
import type { GeoGap, Owner, ScoredLead } from "@/lib/types";

const TIER_STYLES: Record<ScoredLead["tier"], string> = {
  A: "bg-accent text-white",
  B: "border border-line text-ink",
  C: "border border-line text-faint",
};

function geoColor(score: number): string {
  if (score >= 70) return "var(--color-accent)";
  if (score >= 40) return "var(--color-amber)";
  return "var(--color-visible)";
}

function hostname(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function channelLabel(channel: NonNullable<Owner["channel"]>): { label: string; href?: string } {
  const h = channel.value.replace(/^@/, "");
  switch (channel.kind) {
    case "email":
      return { label: `✉ ${channel.value}`, href: `mailto:${channel.value}` };
    case "instagram":
      return { label: `IG @${h}`, href: `https://instagram.com/${h}` };
    case "phone":
      return { label: `☎ ${channel.value}`, href: `tel:${channel.value}` };
    case "website_form":
      return { label: "Website form", href: channel.value };
  }
}

function competitors(geoGap: GeoGap): string[] {
  try {
    const lists = JSON.parse(geoGap.rawAnswer) as { q: string; top: string[] }[];
    return Array.from(new Set(lists.flatMap((l) => l.top))).slice(0, 8);
  } catch {
    return [];
  }
}

function Meter({ value, color }: { value: number; color: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
      <div className="h-full rounded-full" style={{ width: `${Math.max(3, value)}%`, background: color }} />
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="shrink-0 rounded-md border border-line px-2 py-0.5 text-xs text-muted transition-colors hover:bg-paper"
    >
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}

interface Props {
  lead?: ScoredLead;
  rank: number;
  fallbackName?: string;
  fallbackAddress?: string;
  enriching?: boolean;
  index?: number;
}

export function BusinessCard({ lead, rank, fallbackName, fallbackAddress, enriching, index = 0 }: Props) {
  const business = lead?.business;
  const name = business?.name ?? fallbackName ?? "";
  const address = business?.address ?? fallbackAddress ?? "";
  const site = hostname(business?.website);
  const owner = lead?.owner;
  const geoGap = lead?.geoGap;
  const evidence = owner?.signals.find((s) => s.source === "web_search")?.evidence;
  const showEvidence = evidence && /^https?:\/\//.test(evidence);
  const channel = owner?.channel ? channelLabel(owner.channel) : undefined;

  return (
    <li
      className="animate-rise rounded-2xl border border-line bg-panel p-4 transition-shadow hover:shadow-[0_2px_24px_rgba(20,17,15,0.06)] sm:p-5"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="flex gap-3 sm:gap-4">
        <div className="w-5 shrink-0 pt-1 font-mono text-sm text-faint sm:w-6">{String(rank).padStart(2, "0")}</div>
        <div className="min-w-0 flex-1">
          {/* Header */}
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="min-w-0 truncate text-lg font-semibold text-ink">{name}</h3>
            {lead && (
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${TIER_STYLES[lead.tier]}`}>
                {lead.tier} · {lead.priority}
              </span>
            )}
          </div>
          <p className="mt-0.5 flex items-center gap-2 text-sm text-muted">
            {business?.rating != null && <span className="shrink-0 text-ink">★ {business.rating.toFixed(1)}</span>}
            <span className="min-w-0 truncate">{address}</span>
          </p>

          {/* Signal meters */}
          {lead && geoGap && (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex items-baseline justify-between text-xs">
                  <span className="font-medium text-ink">
                    {geoGap.mentioned ? `AI-visible · #${geoGap.rank}` : "Invisible in AI search"}
                  </span>
                  <span className="font-mono text-faint">gap {geoGap.score}</span>
                </div>
                <Meter value={geoGap.score} color={geoColor(geoGap.score)} />
              </div>
              <div>
                <div className="mb-1 flex items-baseline justify-between text-xs">
                  <span className="font-medium text-ink">Reachability</span>
                  <span className="font-mono text-faint">{lead.reachScore}</span>
                </div>
                <Meter value={lead.reachScore} color="var(--color-ink)" />
              </div>
            </div>
          )}

          {/* Owner */}
          <div className="mt-4">
            {enriching && !owner ? (
              <p className="text-sm text-faint">Scoring lead…</p>
            ) : owner ? (
              <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="min-w-0 break-words font-medium text-ink">{owner.name ?? <span className="text-faint">Owner unconfirmed</span>}</span>
                {channel &&
                  (channel.href ? (
                    <a href={channel.href} target="_blank" rel="noopener noreferrer" className="min-w-0 break-all text-muted hover:text-accent hover:underline">
                      {channel.label}
                    </a>
                  ) : (
                    <span className="min-w-0 break-all text-muted">{channel.label}</span>
                  ))}
                {site && (
                  <a href={business?.website} target="_blank" rel="noopener noreferrer" className="min-w-0 break-all text-muted hover:underline">
                    {site}
                  </a>
                )}
                {showEvidence && (
                  <a href={evidence} target="_blank" rel="noopener noreferrer" className="shrink-0 text-xs text-faint hover:underline">
                    source ↗
                  </a>
                )}
              </div>
            ) : null}
          </div>

          {/* Opener */}
          {lead?.draftedOpener && (
            <div className="mt-4 rounded-xl border border-line bg-paper p-4">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-faint">Drafted opener → {owner?.channel?.kind ?? "email"}</span>
                <CopyButton text={lead.draftedOpener} />
              </div>
              <p className="text-sm leading-relaxed text-ink">{lead.draftedOpener}</p>
              {lead.notes.length > 0 && <p className="mt-2 text-xs text-accent">⚠ {lead.notes.join(" ")}</p>}
            </div>
          )}

          {/* Evidence reveal */}
          {geoGap && competitors(geoGap).length > 0 && (
            <details className="group mt-3">
              <summary className="cursor-pointer list-none font-mono text-[11px] uppercase tracking-wider text-faint hover:text-muted">
                ↳ why — the AI&apos;s actual answer
              </summary>
              <div className="mt-2 rounded-xl bg-paper p-3 text-sm text-muted">
                When locals ask AI for the best {business?.category} in {business?.city}, it names:
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {competitors(geoGap).map((c) => (
                    <span key={c} className="rounded-full border border-line bg-panel px-2 py-0.5 text-xs text-ink">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </details>
          )}
        </div>
      </div>
    </li>
  );
}
