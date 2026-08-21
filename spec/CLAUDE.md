# hookhub — MVP Specification

**Status:** draft · **Version:** 0.1 · **Last updated:** 2026-08-21

> This file is a product specification, not a set of coding rules. Because it is named `CLAUDE.md`,
> Claude Code loads it as context when working in this directory — treat it as the authoritative
> description of what v0.1 should be, and keep it updated when scope changes. Repo-wide conventions
> live in the root `CLAUDE.md`.

## 1. Overview

hookhub is a directory for discovering open-source [Claude Code hooks](https://code.claude.com/docs/en/hooks).
Hooks are powerful but effectively undiscoverable today: they live scattered across individual
GitHub repos and a handful of "awesome" lists, with no single place to browse them by purpose.

The MVP answers exactly one question:

> **What Claude Code hooks exist, what do they do, and where is their repo?**

Every scope decision below follows from that sentence. If a feature does not help answer it, it is
out of scope for v0.1.

**Audience:** developers who already use Claude Code and want to extend it — not newcomers who need
to be taught what a hook is.

## 2. Goals

| # | Goal |
|---|---|
| G1 | Browse a curated set of hooks as a responsive card grid on a single page |
| G2 | Narrow the set by category |
| G3 | Narrow the set by free-text search over name and description |
| G4 | Reach any hook's GitHub repo in one click |
| G5 | Show live repo signals (stars, last activity) so users can judge whether a hook is maintained |

## 3. Non-goals (v0.1)

Explicitly out of scope, to keep the MVP shippable:

- No authentication, user accounts, or profiles
- No web submission form — new hooks are added by pull request against the registry file
- No database, ORM, or persistence layer of any kind
- No per-hook detail pages (the GitHub repo *is* the detail page)
- No voting, favorites, or comments
- No one-click install or `settings.json` snippet generation
- No automatic discovery via the GitHub Search API — the registry is hand-curated
- No pagination or infinite scroll (the seed set is ~11 entries)
- No sorting controls
- No dark-mode toggle — the scaffold's `prefers-color-scheme` behavior is inherited as-is

## 4. Domain background

A Claude Code hook is a handler configured in `settings.json` that fires on a lifecycle event. The
official docs define **31 events**; the ones that matter most for categorizing real-world hooks are:

`SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PermissionRequest`, `PostToolUse`,
`PostToolUseFailure`, `Notification`, `SubagentStart`, `SubagentStop`, `Stop`, `PreCompact`,
`PostCompact`, `InstructionsLoaded`, `SessionEnd`.

> **Implementation note:** the `HookEvent` union must be transcribed from
> <https://code.claude.com/docs/en/hooks> at implementation time. Do not invent event names from
> memory — the set changed in Claude Code's recent versions and includes events such as
> `PostToolBatch`, `TeammateIdle`, and `Elicitation` that are easy to miss.

This matters because `events` is a display field on each card: knowing a hook is a `PreToolUse` hook
tells a developer immediately whether it can *block* an action or merely react to one.

## 5. Data model

### 5.1 Design decision: curated registry + live enrichment

Hook data comes from **two** sources, and the split is deliberate:

- **Curated, versioned in git** — `name`, `category`, `description`, `repo`. These are *editorial*
  fields. No GitHub endpoint knows that a repo belongs in "Security & Guardrails"; category is a
  human judgment, and GitHub's own `description` is often too long, missing, or written for a
  different audience.
- **Live from the GitHub REST API** — `stars`, `updatedAt`, `license`, `archived`. These are facts
  about the repo that go stale the moment you copy them into a file.

This is why the registry exists alongside the live API rather than instead of it.

### 5.2 Types

```ts
// lib/types.ts
export type HookCategory =
  | 'Security & Guardrails'
  | 'Code Quality'
  | 'Observability'
  | 'Notifications & Sound'
  | 'Git & Version Control'
  | 'Context & Memory'
  | 'Cost & Model Routing'
  | 'Session & Workflow'

// Transcribe the full union from the official docs — see §4.
export type HookEvent = 'PreToolUse' | 'PostToolUse' | 'Stop' | 'Notification' | /* …the rest of the 31 */

/** A single curated entry. Source of truth: data/hooks.json */
export interface RegistryHook {
  slug: string            // stable unique id, kebab-case, used as React key
  name: string            // display name
  category: HookCategory
  description: string     // one sentence, editorial, ≤140 chars
  repo: string            // "owner/name"
  kind: 'hook' | 'collection'  // a single hook, or a repo bundling many
  events?: HookEvent[]    // omit when unconfirmed — never guess
  path?: string           // optional subpath when the hook lives inside a larger repo
}

/** A registry entry after GitHub enrichment. */
export interface EnrichedHook extends RegistryHook {
  url: string                    // https://github.com/{repo}
  stars: number | null           // null = enrichment unavailable
  updatedAt: string | null       // ISO date of last push
  license: string | null
  archived: boolean
  stale: boolean                 // true when enrichment failed for this entry
}
```

`stars: null` is a **contract, not an error state**. The UI must treat it as "unknown" and simply
omit the stat. See §6.3.

The `kind` field exists because some of the best hook resources are curated collections rather than
single hooks. Conflating the two would misrepresent the data; a 52k-star "awesome" list is not a
hook, and the card must not imply it is.

## 6. GitHub integration

### 6.1 Requests

One `GET https://api.github.com/repos/{owner}/{repo}` per registry entry, issued in parallel with
`Promise.allSettled` so a single 404 or timeout degrades one card instead of collapsing the grid.

Required headers:

```
Accept: application/vnd.github+json
X-GitHub-Api-Version: 2022-11-28
Authorization: Bearer ${GITHUB_TOKEN}   // omitted when unset
```

### 6.2 Caching

**Verified against the bundled docs** (`node_modules/next/dist/docs/01-app/02-guides/caching-without-cache-components.md`)
— do not rely on pre-16 assumptions:

- In Next.js 16, `fetch` is **not cached by default**. Caching must be opted into explicitly:
  `fetch(url, { cache: 'force-cache', next: { revalidate: 3600 } })`.
- The page also sets `export const revalidate = 3600` so the route is statically rendered and
  refreshed hourly. Hourly is ample — star counts are not time-critical.
- `cacheComponents` is **disabled** in `next.config.ts`, so `use cache`, `cacheLife`, and `cacheTag`
  are **unavailable**. Do not reach for them.

Net effect: one burst of ~11 API calls per hour, not per visitor.

### 6.3 Authentication and rate limits

Unauthenticated GitHub API requests are limited to **60/hour per IP**, which ~11 repos exhaust
almost immediately in development. Authenticated requests get **5,000/hour**.

- `GITHUB_TOKEN` is read from `.env.local`, already covered by the `.env*` rule in `.gitignore`.
- A committed `.env.example` documents the variable. A fine-grained token with **no scopes** is
  sufficient — only public repo data is read.
- The token is read exclusively in server-side code and must never be referenced from a Client
  Component or prefixed `NEXT_PUBLIC_`.

### 6.4 Graceful degradation (hard requirement)

If the token is missing, the rate limit is hit, or GitHub is unreachable, the page **must still
render** every card using registry data alone (name, category, description, repo link), with stars
and last-updated omitted. The site never shows an error page because of a third-party dependency.

This is the requirement that makes a live data source acceptable for an MVP; without it, a rate-limit
window would take the whole site down.

## 7. UI

Single route, `/`.

### 7.1 Layout

1. **Header** — "hookhub" plus a one-line pitch ("Discover open-source hooks for Claude Code").
2. **Controls row** — search input (left), category filter chips (below or right).
3. **Grid** — `grid gap-6 sm:grid-cols-2 lg:grid-cols-3`.
4. **Footer** — link to the official hooks docs and to the registry file for contributions.

### 7.2 Hook card

| Element | Notes |
|---|---|
| Name | Card heading |
| Category badge | Subtle; consistent color per category |
| Description | 2-line clamp |
| Event badges | Monospace, only when `events` is present |
| Meta row | `owner · ★ stars · updated {relative}` — each part hidden when null |
| Link | The whole card is a link to `url`, `target="_blank" rel="noopener noreferrer"` |
| Collection marker | When `kind === 'collection'`, label it so it is not mistaken for a single hook |
| Archived marker | When `archived`, show an "archived" badge |

No owner avatars in v0.1 — that would require configuring `images.remotePatterns` for
`avatars.githubusercontent.com` in `next.config.ts`, which is deferred to §10.

### 7.3 Filtering behavior

- Category chips: single-select, with an "All" default.
- Search: case-insensitive substring match over `name` + `description`, applied on every keystroke.
- Search and category **compose** (logical AND).
- Empty state: when the combination matches nothing, show a short message and a "clear filters"
  affordance.
- All filtering is client-side over an already-fetched array. There is no server round-trip, no
  debounce, and no URL state in v0.1.

## 8. Architecture

```
app/
  layout.tsx                    # replace placeholder metadata
  page.tsx                      # Server Component: fetch + enrich, render shell
  globals.css                   # remove the Arial body override
  _components/
    hook-grid.tsx               # "use client" — search + category state
    hook-card.tsx               # presentational, stateless
lib/
  types.ts                      # §5.2
  github.ts                     # enrichment, caching, degradation
data/
  hooks.json                    # the curated registry
.env.example                    # documents GITHUB_TOKEN
```

**Server/client boundary:** `app/page.tsx` stays a Server Component and does all fetching, so
`GITHUB_TOKEN` never enters the client bundle. It passes a resolved `EnrichedHook[]` into
`hook-grid.tsx`, which is the only Client Component and owns nothing but filter state. This is the
smallest boundary that satisfies G2/G3.

Imports use the `@/*` alias, which maps to the repo root per `tsconfig.json`. There is no `src/`.

### 8.1 Scaffold cleanup included in this work

Two leftovers from `create-next-app` that would otherwise ship:

- `app/layout.tsx` — `metadata` still reads "Create Next App" / "Generated by create next app".
  Replace with hookhub's title and description.
- `app/globals.css` — `body { font-family: Arial, Helvetica, sans-serif }` overrides the Geist fonts
  that `layout.tsx` loads, so text renders in Arial unless a `font-sans` utility is applied
  explicitly. Remove the declaration and let the `@theme inline` token drive it.

## 9. Seed data

All 12 candidate repos below were verified against the GitHub API on 2026-08-21 (a 13th candidate,
`kcwoodfield/claude-code-multi-agent-observability`, returned 404 and was dropped). Star counts are
shown for reference only — at runtime they come from the live API.

| Repo | Category | Kind | ★ | Notes |
|---|---|---|---|---|
| `disler/claude-code-hooks-mastery` | Session & Workflow | hook | 3.9k | Reference implementation across the lifecycle events |
| `disler/claude-code-hooks-multi-agent-observability` | Observability | hook | 1.5k | Streams hook events to a live dashboard |
| `dwarvesf/claude-guardrails` | Security & Guardrails | hook | 33 | Deny rules, shell hooks, prompt-injection defense |
| `rulebricks/claude-code-guardrails` | Security & Guardrails | hook | 78 | Real-time guardrails on tool calls |
| `wangbooth/Claude-Code-Guardrails` | Git & Version Control | hook | 55 | Branch protection and automatic checkpointing |
| `liberzon/claude-hooks` | Security & Guardrails | hook | 17 | `PreToolUse`; decomposes compound bash commands |
| `panuhorsmalahti/claude-code-permissions-hook` | Security & Guardrails | hook | 2 | `PreToolUse`; granular permission control |
| `pascalporedda/awesome-claude-code` | Notifications & Sound | hook | 86 | `Notification`, `Stop`, `SubagentStop` audio alerts |
| `ithiria894/awesome-claude-code-hooks` | Session & Workflow | collection | 22 | 14-category curated hook index |
| `rohitg00/awesome-claude-code-toolkit` | Session & Workflow | collection | 2.5k | Large toolkit including ~20 hooks |
| `hesreallyhim/awesome-claude-code` | Session & Workflow | collection | 52.8k | The canonical Claude Code resource list |

`varun86/awesome-claude-code-sounds` exists but is a fork of `pascalporedda/awesome-claude-code` with
an identical description, so it is excluded as a duplicate.

**Two constraints on the seed set:**

1. Every `repo` value must return HTTP 200 before being committed. With live data, a bad slug is a
   404 at render time, not a compile error:

   ```bash
   jq -r '.[].repo' data/hooks.json | while read -r r; do
     printf '%s %s\n' "$(curl -s -o /dev/null -w '%{http_code}' "https://api.github.com/repos/$r")" "$r"
   done
   ```

2. `events` may only be populated when confirmed from the repo's own README or hook config. Several
   entries above have events inferred from a third-party index; verify or omit.

## 10. Acceptance criteria

- [ ] `/` renders one card per registry entry in a grid
- [ ] Grid is 1 column on mobile, 2 at `sm`, 3 at `lg`
- [ ] Selecting a category chip narrows the set; "All" restores it
- [ ] Typing in search filters over name and description, case-insensitively
- [ ] Search and category filter compose correctly
- [ ] Empty state appears when nothing matches, with a way to clear filters
- [ ] Each card opens the correct GitHub repo in a new tab
- [ ] Cards show stars and last-updated when enrichment succeeds
- [ ] **With `GITHUB_TOKEN` unset, the page still renders all cards** without stars or dates
- [ ] Collections are visually distinguishable from individual hooks
- [ ] `npx tsc --noEmit` passes
- [ ] `npm run lint` passes
- [ ] Legible in both light and dark (`prefers-color-scheme`)
- [ ] No placeholder "Create Next App" metadata remains; body text renders in Geist, not Arial

## 11. Future work

Ordered roughly by value per unit of effort:

1. Copyable `settings.json` snippet per hook — the biggest gap between "found it" and "using it"
2. Sort by stars or recent activity
3. Filter by hook event (`PreToolUse`, `Stop`, …)
4. Per-hook detail pages with README excerpts
5. Owner avatars (requires `images.remotePatterns` for `avatars.githubusercontent.com`)
6. Semi-automatic discovery via the GitHub Search API by topic, feeding a review queue rather than
   publishing directly
7. Submission flow beyond pull requests
8. Pagination once the registry outgrows a single screenful

## 12. References

- Claude Code hooks reference — <https://code.claude.com/docs/en/hooks>
- Next.js 16 caching without Cache Components — `node_modules/next/dist/docs/01-app/02-guides/caching-without-cache-components.md`
- GitHub REST API, repositories — <https://docs.github.com/en/rest/repos/repos>
- Repo conventions and framework rules — `../CLAUDE.md`, `../AGENTS.md`
