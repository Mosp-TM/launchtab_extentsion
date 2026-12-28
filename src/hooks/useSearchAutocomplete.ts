"use client";

import { useEffect, useState } from "react";
import type { SearchEngine } from "@/store/settingsStore";

// Search engines answer in one of three shapes: [query, [phrases]],
// [{ phrase }] or { results: [{ query }] }.
function parseSuggestions(data: unknown): string[] {
  if (Array.isArray(data) && Array.isArray(data[1])) return data[1] as string[];
  if (Array.isArray(data)) {
    return (data as Array<{ phrase?: string }>)
      .map((item) => item.phrase ?? "")
      .filter(Boolean);
  }
  const results = (data as { results?: Array<{ query: string }> }).results;
  return (results ?? []).map((item) => item.query).filter(Boolean);
}

async function fetchGoogleSuggestions(
  query: string,
  signal: AbortSignal,
): Promise<string[]> {
  const response = await fetch(
    `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(query)}`,
    { signal },
  );
  const text = await response.text();
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) return [];
  const parsed = JSON.parse(match[0]) as [string, string[]];
  return Array.isArray(parsed[1]) ? parsed[1] : [];
}

async function fetchDuckDuckGoSuggestions(
  query: string,
  signal: AbortSignal,
): Promise<string[]> {
  const response = await fetch(
    `https://duckduckgo.com/ac/?q=${encodeURIComponent(query)}&type=list`,
    { signal },
  );
  return parseSuggestions(await response.json());
}

async function fetchBingSuggestions(
  query: string,
  signal: AbortSignal,
): Promise<string[]> {
  const response = await fetch(
    `https://api.bing.com/osjson.aspx?query=${encodeURIComponent(query)}`,
    { signal },
  );
  const text = await response.text();
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) return [];
  const parsed = JSON.parse(match[0]) as [string, string[]];
  return Array.isArray(parsed[1]) ? parsed[1] : [];
}

async function fetchBraveSuggestions(
  query: string,
  signal: AbortSignal,
): Promise<string[]> {
  const response = await fetch(
    `https://search.brave.com/api/suggest?q=${encodeURIComponent(query)}`,
    { signal },
  );
  return parseSuggestions(await response.json());
}

// Outside an extension (the Dia helper serves this page from 127.0.0.1) the
// browser blocks cross-site requests, so the helper fetches suggestions for us.
async function fetchLocalSuggestions(
  query: string,
  searchEngine: SearchEngine,
  signal: AbortSignal,
): Promise<string[]> {
  const response = await fetch(
    `/suggest/${searchEngine}?q=${encodeURIComponent(query)}`,
    { signal },
  );
  return parseSuggestions(await response.json());
}

async function fetchSuggestions(
  query: string,
  searchEngine: SearchEngine,
  signal: AbortSignal,
): Promise<string[]> {
  if (window.location.protocol !== "chrome-extension:") {
    return fetchLocalSuggestions(query, searchEngine, signal);
  }

  switch (searchEngine) {
    case "duckduckgo":
      return fetchDuckDuckGoSuggestions(query, signal);
    case "bing":
      return fetchBingSuggestions(query, signal);
    case "brave":
      return fetchBraveSuggestions(query, signal);
    default:
      return fetchGoogleSuggestions(query, signal);
  }
}

export function useSearchAutocomplete(
  query: string,
  searchEngine: SearchEngine,
) {
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      fetchSuggestions(trimmed, searchEngine, controller.signal)
        .then(setSuggestions)
        .catch(() => {
          if (!controller.signal.aborted) {
            setSuggestions([]);
          }
        });
    }, 120);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query, searchEngine]);

  return suggestions;
}
