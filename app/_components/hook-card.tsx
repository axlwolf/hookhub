import type { EnrichedHook } from "@/lib/types";

/** Compact star counts: 3900 -> "3.9k", 52770 -> "52.8k". */
function formatStars(stars: number): string {
  if (stars < 1000) return String(stars);
  return `${(stars / 1000).toFixed(1).replace(/\.0$/, "")}k`;
}

/** "3 days ago", "2 months ago" — coarse is fine for a maintenance signal. */
function formatUpdated(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 1) return "today";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

/** How many event badges fit before we collapse the rest into "+N". */
const MAX_VISIBLE_EVENTS = 3;

export function HookCard({ hook }: { hook: EnrichedHook }) {
  const owner = hook.repo.split("/")[0];
  const visibleEvents = hook.events?.slice(0, MAX_VISIBLE_EVENTS) ?? [];
  const hiddenEventCount = (hook.events?.length ?? 0) - visibleEvents.length;

  return (
    <a
      href={hook.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col gap-3 rounded-xl border border-black/10 bg-white p-5 transition-colors hover:border-black/25 dark:border-white/15 dark:bg-white/[.03] dark:hover:border-white/30"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-semibold leading-snug text-black group-hover:underline dark:text-zinc-50">
          {hook.name}
        </h2>
        {hook.stars !== null && (
          <span className="shrink-0 text-sm tabular-nums text-zinc-500 dark:text-zinc-400">
            ★ {formatStars(hook.stars)}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-black/[.06] px-2 py-0.5 text-xs text-zinc-700 dark:bg-white/[.08] dark:text-zinc-300">
          {hook.category}
        </span>
        {hook.kind === "collection" && (
          <span className="rounded-full border border-black/15 px-2 py-0.5 text-xs text-zinc-600 dark:border-white/20 dark:text-zinc-400">
            collection
          </span>
        )}
        {hook.archived && (
          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-700 dark:text-amber-400">
            archived
          </span>
        )}
      </div>

      <p className="line-clamp-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        {hook.description}
      </p>

      {visibleEvents.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {visibleEvents.map((event) => (
            <code
              key={event}
              className="rounded bg-black/[.05] px-1.5 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-white/[.06] dark:text-zinc-400"
            >
              {event}
            </code>
          ))}
          {hiddenEventCount > 0 && (
            <span className="px-1 py-0.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-500">
              +{hiddenEventCount}
            </span>
          )}
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-x-2 pt-1 text-xs text-zinc-500 dark:text-zinc-500">
        <span>{owner}</span>
        {hook.license && (
          <>
            <span aria-hidden>·</span>
            <span>{hook.license}</span>
          </>
        )}
        {hook.updatedAt && (
          <>
            <span aria-hidden>·</span>
            <span>updated {formatUpdated(hook.updatedAt)}</span>
          </>
        )}
      </div>
    </a>
  );
}
