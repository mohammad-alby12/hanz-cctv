"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { api } from "@/lib/api";
import type { Place } from "@/lib/types";

export function PlaceSearch({
  onSelect,
}: {
  onSelect: (place: { lat: number; lng: number; name: string }) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [status, setStatus] = useState("");

  function choose(p: Place) {
    setResults([]);
    onSelect({ lat: p.lat, lng: p.lng, name: [p.name, p.country].filter(Boolean).join(", ") });
  }

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setStatus("Searching…");
    setResults([]);
    try {
      const { results } = await api.geocode(query.trim());
      setStatus(results.length ? "" : "No place found with that name.");
      if (results.length) {
        choose(results[0]);
        setResults(results.slice(1, 5));
      }
    } catch {
      setStatus("Search failed. Try again.");
    }
  }

  return (
    <div className="mx-auto mb-5 max-w-xl px-4">
      <form onSubmit={search} className="glass glass-pill flex items-center gap-2 py-1.5 pl-4 pr-1.5">
        <Search size={16} className="shrink-0 text-[var(--gray-5)]" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="City name"
          placeholder="City name, e.g. Jakarta"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--gray-5)]"
        />
        <button type="submit" className="rounded-full bg-white px-4 py-1.5 text-sm text-black">
          Search
        </button>
      </form>

      {status && <p className="mt-2 text-center text-xs text-[var(--gray-5)]">{status}</p>}

      {results.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--gray-5)]">
          Or:
          {results.map((p) => (
            <button
              key={`${p.lat},${p.lng}`}
              onClick={() => choose(p)}
              className="glass glass-pill px-3 py-1 text-[var(--gray-6)]"
            >
              {[p.name, p.region, p.country].filter(Boolean).join(", ")}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
