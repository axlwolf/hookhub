import { Faq } from "@/app/_components/faq";
import { HookGrid } from "@/app/_components/hook-grid";
import { RainHero } from "@/app/_components/rain-hero";
import { getHooks } from "@/lib/github";

// Statically render and refresh hourly — star counts are not time-critical.
export const revalidate = 3600;

export default async function Home() {
  const hooks = await getHooks();
  const degraded = hooks.every((hook) => hook.stale);
  const collectionCount = hooks.filter(
    (hook) => hook.kind === "collection",
  ).length;

  return (
    <div className="flex flex-1 flex-col font-sans">
      <RainHero hookCount={hooks.length} collectionCount={collectionCount} />

      <div className="flex flex-1 flex-col items-center bg-zinc-50 dark:bg-black">
        <div className="flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10">
          <header id="hooks" className="flex scroll-mt-6 flex-col gap-2">
            <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
              The registry
            </h2>
            <p className="text-lg text-zinc-600 dark:text-zinc-400">
              Search by name or description, or narrow by category.
            </p>
          </header>

          {degraded && (
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/[.07] px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
              Live GitHub data is unavailable, so stars and activity are hidden.
              Set <code className="font-mono">GITHUB_TOKEN</code> in{" "}
              <code className="font-mono">.env.local</code> to enable them.
            </p>
          )}

          <main className="flex flex-col gap-16">
            <HookGrid hooks={hooks} />
            <Faq />
          </main>

          <footer className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-black/10 pt-6 text-sm text-zinc-500 dark:border-white/10 dark:text-zinc-500">
            <a
              href="https://code.claude.com/docs/en/hooks"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-black dark:hover:text-zinc-200"
            >
              Hooks documentation
            </a>
            <a href="#faq" className="hover:text-black dark:hover:text-zinc-200">
              Questions
            </a>
            <span className="text-zinc-400 dark:text-zinc-600">
              Know a hook worth listing? Add it to{" "}
              <code className="font-mono">data/hooks.json</code>.
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}
