import registry from "@/data/hooks.json";
import type { EnrichedHook, RegistryHook } from "@/lib/types";

const GITHUB_API = "https://api.github.com";

/**
 * One hour. In Next.js 16 `fetch` is NOT cached by default, so caching is opted
 * into explicitly below — see spec/CLAUDE.md §6.2. `cacheComponents` is off, so
 * `use cache` is unavailable.
 */
const REVALIDATE_SECONDS = 3600;

/** The subset of the repos payload we actually render. */
interface GitHubRepo {
  stargazers_count: number;
  pushed_at: string;
  archived: boolean;
  license: { spdx_id: string | null } | null;
}

/**
 * Fetch one repo. Returns null on any failure — a missing token, a 404, a rate
 * limit, or a network error. Callers degrade instead of throwing, because the
 * page must render without GitHub (spec §6.4).
 */
async function fetchRepo(repo: string): Promise<GitHubRepo | null> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  // Server-only. Never expose this to the client bundle.
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${GITHUB_API}/repos/${repo}`, {
      headers,
      cache: "force-cache",
      next: { revalidate: REVALIDATE_SECONDS },
    });

    if (!response.ok) {
      console.warn(`[github] ${repo} responded ${response.status}`);
      return null;
    }

    return (await response.json()) as GitHubRepo;
  } catch (error) {
    console.warn(`[github] ${repo} failed to fetch`, error);
    return null;
  }
}

/**
 * The curated registry enriched with live GitHub data. Every registry entry is
 * always returned; entries whose enrichment failed come back with `stale: true`
 * and null stats so the UI can omit them.
 */
export async function getHooks(): Promise<EnrichedHook[]> {
  const hooks = registry as RegistryHook[];

  const results = await Promise.allSettled(
    hooks.map((hook) => fetchRepo(hook.repo)),
  );

  return hooks.map((hook, index) => {
    const result = results[index];
    const repo = result.status === "fulfilled" ? result.value : null;

    return {
      ...hook,
      url: `https://github.com/${hook.repo}`,
      stars: repo?.stargazers_count ?? null,
      updatedAt: repo?.pushed_at ?? null,
      license: repo?.license?.spdx_id ?? null,
      archived: repo?.archived ?? false,
      stale: repo === null,
    };
  });
}
