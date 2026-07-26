"use client";

import { useState } from "react";
import type { Business, Owner, ScoredLead } from "@/lib/types";

function geoChip(score: number): string {
  if (score >= 70) return "bg-rose-50 text-rose-700 border-rose-200";
  if (score >= 40) return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-emerald-50 text-emerald-700 border-emerald-200";
}
const TIER_STYLES: Record<ScoredLead["tier"], string> = {
  A: "bg-neutral-900 text-white",
  B: "bg-neutral-200 text-neutral-700",
  C: "bg-neutral-100 text-neutral-400",
};
const CONF_STYLES: Record<Owner["confidence"], string> = {
  high: "bg-emerald-50 text-emerald-700 border-emerald-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-neutral-100 text-neutral-500 border-neutral-200",
};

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
      return { label: "Website contact form", href: channel.value };
  }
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
      className="shrink-0 rounded-md border border-neutral-200 px-2 py-1 text-xs text-neutral-600 hover:bg-neutral-50"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

interface Props {
  business: Business;
  rank: number;
  lead?: ScoredLead;
  enriching?: boolean;
}

export function BusinessCard({ business, rank, lead, enriching }: Props) {
  const site = hostname(business.website);
  const owner = lead?.owner;
  const geoGap = lead?.geoGap;
  const evidence = owner?.signals.find((s) => s.source === "web_search")?.evidence;
  const showEvidence = evidence && /^https?:\/\//.test(evidence);
  const channel = owner?.channel ? channelLabel(owner.channel) : undefined;

  return (
    <li className="flex items-start gap-4 rounded-xl border border-neutral-200 bg-white p-4 transition-shadow hover:shadow-sm">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 font-mono text-xs text-neutral-500">
        {rank}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="truncate font-semibold text-neutral-900">{business.name}</h3>
          <div className="flex shrink-0 items-center gap-2 text-sm">
            {business.rating != null && (
              <span className="text-neutral-500">
                ★ {business.rating.toFixed(1)}
                {business.reviewCount != null && <span className="text-neutral-400"> · {business.reviewCount}</span>}
              </span>
            )}
            {lead && (
              <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${TIER_STYLES[lead.tier]}`} title={`priority ${lead.priority}`}>
                {lead.tier} · {lead.priority}
              </span>
            )}
          </div>
        </div>
        <p className="mt-0.5 truncate text-sm text-neutral-500">{business.address}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          {site && (
            <a href={business.website} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:underline">
              {site}
            </a>
          )}
          {business.phone && <span className="text-neutral-500">{business.phone}</span>}
        </div>

        {geoGap && (
          <div className="mt-2 flex items-center gap-2 text-sm">
            <span className={`rounded border px-1.5 py-0.5 text-xs font-medium ${geoChip(geoGap.score)}`}>GEO gap {geoGap.score}</span>
            <span className="text-neutral-500">{geoGap.mentioned ? `AI-visible · best #${geoGap.rank}` : "Invisible in AI search"}</span>
          </div>
        )}

        <div className="mt-3 border-t border-neutral-100 pt-3">
          {enriching && !owner ? (
            <p className="text-sm text-neutral-400">Finding owner…</p>
          ) : owner ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="font-medium text-neutral-800">
                {owner.name ?? <span className="text-neutral-400">Owner unconfirmed</span>}
              </span>
              <span className={`rounded border px-1.5 py-0.5 text-xs ${CONF_STYLES[owner.confidence]}`}>{owner.confidence}</span>
              {channel &&
                (channel.href ? (
                  <a href={channel.href} target="_blank" rel="noopener noreferrer" className="text-neutral-600 hover:underline">
                    {channel.label}
                  </a>
                ) : (
                  <span className="text-neutral-600">{channel.label}</span>
                ))}
              {showEvidence && (
                <a href={evidence} target="_blank" rel="noopener noreferrer" className="text-xs text-neutral-400 hover:underline">
                  source ↗
                </a>
              )}
              {lead && <span className="ml-auto text-xs text-neutral-400">reach {lead.reachScore}</span>}
            </div>
          ) : null}

          {lead?.draftedOpener && (
            <div className="mt-3 rounded-lg bg-neutral-50 p-3">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-neutral-400">Drafted opener</span>
                <CopyButton text={lead.draftedOpener} />
              </div>
              <p className="text-sm text-neutral-700">{lead.draftedOpener}</p>
              {lead.notes.length > 0 && (
                <p className="mt-2 text-xs text-amber-700">⚠ {lead.notes.join(" ")}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
