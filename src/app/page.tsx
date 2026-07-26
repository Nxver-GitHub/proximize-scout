import { Scout } from "@/components/scout";
import { getDemo } from "@/lib/demo";

const STEPS = [
  { n: "01", title: "Find", body: "Local businesses by city + category, via Google Places." },
  { n: "02", title: "Owner", body: "Triangulate the decision-maker + a reachable channel where LinkedIn has nothing." },
  { n: "03", title: "GEO gap", body: "Score AI-search invisibility — missing when locals ask ChatGPT?" },
  { n: "04", title: "Reach", body: "Rank by need, draft an opener that cites the gap." },
];

export default function Home() {
  const initial = getDemo("coffee-shops")!;

  return (
    <main className="relative flex-1 overflow-hidden">
      <div className="hero-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px]" />

      {/* Hero */}
      <section className="mx-auto max-w-3xl px-6 pt-16 text-center sm:pt-28">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-xs font-medium text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Proximize Scout
        </span>
        <h1 className="mt-6 text-balance font-display text-[2.5rem] font-light leading-[1.08] tracking-tight text-ink sm:text-6xl sm:leading-[1.05]">
          Prospecting for the <span className="text-accent italic">physical world</span>.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
          There&apos;s no &ldquo;Head of RevOps at Tony&apos;s Tacos.&rdquo; Scout finds the owner LinkedIn
          can&apos;t — and scores who most needs to be found in AI search.
        </p>
      </section>

      {/* Board */}
      <section className="mx-auto mt-12 max-w-3xl px-6 pb-20">
        <Scout initial={initial} />
      </section>

      {/* How it works */}
      <section className="border-t border-line bg-panel/50">
        <div className="mx-auto max-w-4xl px-6 py-14">
          <p className="mb-6 font-mono text-xs uppercase tracking-wider text-faint">How Scout works</p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.n}>
                <div className="font-mono text-xs text-accent">{s.n}</div>
                <div className="mt-1 font-semibold text-ink">{s.title}</div>
                <p className="mt-1 text-sm text-muted">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-line py-8 text-center text-sm text-faint">
        Proximize Scout — a prospecting engine for local SMBs. Built by Surya Pugazhenthi.
      </footer>
    </main>
  );
}
