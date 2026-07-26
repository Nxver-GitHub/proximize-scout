import { SearchBar } from "@/components/search-bar";

const STEPS = [
  { n: "01", title: "Find", body: "Pull local businesses by city + category from Google Places." },
  { n: "02", title: "Owner", body: "Triangulate the decision-maker + a reachable channel where LinkedIn has nothing." },
  { n: "03", title: "GEO gap", body: "Score AI-search invisibility — are they missing when locals ask ChatGPT?" },
  { n: "04", title: "Reach", body: "Rank by need and draft a personalized opener that cites the gap." },
];

export default function Home() {
  return (
    <main className="min-h-screen flex-1 bg-white text-neutral-900">
      {/* Hero */}
      <section className="mx-auto max-w-5xl px-6 pt-24 pb-12 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Proximize Scout
        </span>
        <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          Prospecting for the physical world.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-pretty text-lg text-neutral-600">
          There&apos;s no &ldquo;Head of RevOps at Tony&apos;s Tacos.&rdquo; Scout finds the owner
          LinkedIn can&apos;t — and scores who most needs to be found in AI search.
        </p>
        <div className="mx-auto mt-10 max-w-xl">
          <SearchBar />
        </div>
        <p className="mt-3 text-sm text-neutral-500">
          Demo: restaurants &amp; cafes in San Francisco.
        </p>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-5 text-left">
              <div className="font-mono text-xs text-neutral-400">{s.n}</div>
              <div className="mt-1 font-semibold">{s.title}</div>
              <p className="mt-1 text-sm text-neutral-600">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-neutral-200 py-8 text-center text-sm text-neutral-500">
        Proximize Scout — a prospecting engine for local SMBs.
      </footer>
    </main>
  );
}
