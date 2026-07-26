import type { Business } from "@/lib/types";

function hostname(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function BusinessCard({ business, rank }: { business: Business; rank: number }) {
  const site = hostname(business.website);
  return (
    <li className="flex items-start gap-4 rounded-xl border border-neutral-200 bg-white p-4 transition-shadow hover:shadow-sm">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 font-mono text-xs text-neutral-500">
        {rank}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="truncate font-semibold text-neutral-900">{business.name}</h3>
          {business.rating != null && (
            <span className="shrink-0 text-sm text-neutral-500">
              ★ {business.rating.toFixed(1)}
              {business.reviewCount != null && (
                <span className="text-neutral-400"> · {business.reviewCount}</span>
              )}
            </span>
          )}
        </div>
        <p className="mt-0.5 truncate text-sm text-neutral-500">{business.address}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          {site && (
            <a
              href={business.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 hover:underline"
            >
              {site}
            </a>
          )}
          {business.phone && <span className="text-neutral-500">{business.phone}</span>}
        </div>
      </div>
    </li>
  );
}
