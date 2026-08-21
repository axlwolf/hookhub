"use client";

import { useMemo, useState } from "react";
import { HookCard } from "@/app/_components/hook-card";
import type { EnrichedHook, HookCategory } from "@/lib/types";

const ALL = "All" as const;
type CategoryFilter = typeof ALL | HookCategory;

/**
 * The only Client Component: it owns search and category state over an array
 * already fetched on the server, so GITHUB_TOKEN never reaches the client.
 */
export function HookGrid({ hooks }: { hooks: EnrichedHook[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>(ALL);

  // Only categories actually present in the registry — no empty chips.
  const categories = useMemo(() => {
    const present = new Set(hooks.map((hook) => hook.category));
    return [ALL, ...[...present].sort()] as CategoryFilter[];
  }, [hooks]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return hooks.filter((hook) => {
      const matchesCategory = category === ALL || hook.category === category;
      const matchesQuery =
        needle === "" ||
        hook.name.toLowerCase().includes(needle) ||
        hook.description.toLowerCase().includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [hooks, query, category]);

  const isFiltered = query !== "" || category !== ALL;

  function clearFilters() {
    setQuery("");
    setCategory(ALL);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search hooks…"
          aria-label="Search hooks by name or description"
          className="w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder:text-zinc-400 focus:border-black/40 focus:outline-none sm:max-w-sm dark:border-white/15 dark:bg-white/[.03] dark:text-zinc-50 dark:focus:border-white/40"
        />

        <div className="flex flex-wrap gap-1.5">
          {categories.map((option) => {
            const isActive = option === category;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setCategory(option)}
                aria-pressed={isActive}
                className={
                  isActive
                    ? "rounded-full bg-foreground px-3 py-1 text-xs text-background"
                    : "rounded-full border border-black/15 px-3 py-1 text-xs text-zinc-600 transition-colors hover:border-black/35 dark:border-white/15 dark:text-zinc-400 dark:hover:border-white/35"
                }
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-zinc-500 dark:text-zinc-500">
        {visible.length} of {hooks.length} hooks
      </p>

      {visible.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((hook) => (
            <HookCard key={hook.slug} hook={hook} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-black/15 p-8 dark:border-white/15">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No hooks match those filters.
          </p>
          {isFiltered && (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-full bg-foreground px-3 py-1 text-xs text-background"
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
