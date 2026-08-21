# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md
@spec/CLAUDE.md

## Commands

```bash
npm run dev     # dev server on :3000 (Turbopack, the v16 default)
npm run build   # production build
npm start       # serve the production build (requires build first)
npm run lint    # eslint (flat config; no args needed, config sets the targets)
npx tsc --noEmit  # typecheck — there is no `typecheck` script
```

No test runner is configured yet. If you add one, add the script and document how to run a single test here.

## State of the repo

`hookhub` is a bare `create-next-app` scaffold — App Router, TypeScript, Tailwind v4 — with a single commit and no application code beyond `app/layout.tsx` (fonts + metadata) and `app/page.tsx` (the starter splash). There is no architecture to preserve; the first real feature defines it. `app/page.tsx` and the default `metadata` title/description in `app/layout.tsx` are placeholders meant to be replaced.

`spec/CLAUDE.md` holds the product direction and is imported above, so it is always in context: a directory of open-source Claude Code hooks, with the v0.1 MVP scoped to a single searchable, category-filtered grid of cards backed by a curated registry plus live GitHub enrichment. It is the source of truth for scope — keep it current when scope changes, rather than restating scope here.

## Next.js 16.3.1 — verify before writing code

`AGENTS.md` (imported above) is the governing rule: read `node_modules/next/dist/docs/` before writing framework code. The docs mirror the docs-site tree and match the installed version exactly. Entry points that matter most here:

- `01-app/01-getting-started/` — layouts/pages, server vs client components, fetching, caching, route handlers
- `01-app/03-api-reference/03-file-conventions/` — `page`, `layout`, `route`, `proxy`, dynamic routes
- `01-app/03-api-reference/05-config/01-next-config-js/` — one file per `next.config.ts` option

Renames and defaults that differ from pre-16 training data — confirm in the docs rather than assuming:

- **Middleware is now Proxy.** A root `proxy.ts` replaces `middleware.ts`.
- **Turbopack is the default bundler** for both `dev` and `build`. `--webpack` opts out.
- **Typed route props.** `LayoutProps<'/'>`, `PageProps<'/blog/[slug]'>`, `RouteContext<'/api/posts/[id]'>` are globals generated into `.next/types/` — see `app/layout.tsx` for the existing usage. Prefer them over hand-written `params`/`searchParams` types; they only resolve after a dev/build run has generated the types.
- **`cacheComponents`** is off in `next.config.ts`; `use cache`, `cacheLife`, and `cacheTag` require enabling it.

## Styling

Tailwind v4 via the `@tailwindcss/postcss` plugin. There is **no `tailwind.config.js`** — design tokens live in the `@theme inline` block of `app/globals.css`, which maps CSS custom properties (`--background`, `--foreground`, the Geist font variables set in `app/layout.tsx`) to Tailwind utilities like `bg-background` and `font-sans`. Extend the theme by adding variables there, not by creating a JS config.

Dark mode is `prefers-color-scheme` only (media query in `globals.css` plus `dark:` utilities) — there is no class-based toggle or theme provider.

## Conventions

- `@/*` maps to the repo root (`tsconfig.json` paths), so imports read `@/app/...`. There is no `src/` directory.
- TypeScript is `strict`; `next-env.d.ts` is gitignored and regenerated.
