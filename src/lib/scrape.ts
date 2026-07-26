// First-party website scraping for owner signals (email, Instagram, owner-name hints).
// Only fetches the business's OWN site — no third-party scraping.

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
const IG_RE = /instagram\.com\/([a-z0-9_.]+)/i;
const GENERIC_LOCALPARTS = new Set([
  "info", "hello", "contact", "hi", "team", "support", "admin", "office", "sales", "booking", "reservations", "orders",
]);

export interface SiteSignals {
  emails: { address: string; generic: boolean }[];
  instagram?: string;
  /** Cleaned, trimmed page text for LLM owner-name extraction. */
  text: string;
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchText(url: string, timeoutMs = 6000): Promise<string> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "ProximizeScout/1.0 (+prospecting)" },
    });
    if (!res.ok) return "";
    const html = await res.text();
    return html.slice(0, 200_000); // cap size
  } catch {
    return "";
  } finally {
    clearTimeout(t);
  }
}

/** Pull owner-ish signals from the business's own website + common subpages. */
export async function scrapeSite(website?: string): Promise<SiteSignals> {
  const empty: SiteSignals = { emails: [], text: "" };
  if (!website) return empty;

  let origin: string;
  try {
    origin = new URL(website).origin;
  } catch {
    return empty;
  }

  const pages = [website, `${origin}/about`, `${origin}/contact`, `${origin}/our-story`];
  const htmls = await Promise.all(pages.map((p) => fetchText(p)));
  const combinedHtml = htmls.join(" ");
  if (!combinedHtml.trim()) return empty;

  const emailsRaw = Array.from(new Set(combinedHtml.match(EMAIL_RE) ?? []))
    .map((e) => e.toLowerCase())
    .filter((e) => !/(sentry|wixpress|example|\.png|\.jpg|@2x)/.test(e));
  const emails = emailsRaw.map((address) => ({
    address,
    generic: GENERIC_LOCALPARTS.has(address.split("@")[0]),
  }));

  const igMatch = combinedHtml.match(IG_RE);
  const instagram =
    igMatch && !["p", "explore", "accounts"].includes(igMatch[1].toLowerCase())
      ? igMatch[1]
      : undefined;

  const text = stripHtml(htmls[0] || combinedHtml).slice(0, 4000);
  return { emails, instagram, text };
}
