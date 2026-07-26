"use client";

import { useState } from "react";

// Sprint 0: presentational stub. Sprint 1 wires this to /api/search.
export function SearchBar() {
  const [city, setCity] = useState("San Francisco");
  const [category, setCategory] = useState("coffee shops");

  return (
    <form
      className="flex flex-col gap-2 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        // TODO(Sprint 1): call /api/search and render results.
      }}
    >
      <input
        aria-label="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        placeholder="coffee shops"
        className="flex-1 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-900"
      />
      <input
        aria-label="City"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="San Francisco"
        className="flex-1 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-900"
      />
      <button
        type="submit"
        className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700"
      >
        Scout
      </button>
    </form>
  );
}
