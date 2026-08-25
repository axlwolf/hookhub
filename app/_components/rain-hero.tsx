/**
 * The landing scene above the directory. Presentational and server-rendered:
 * the whole rain effect is CSS (see `.rain-*` in globals.css), so this ships no
 * client JavaScript and cannot desynchronise between server and client.
 */
export function RainHero({
  hookCount,
  collectionCount,
}: {
  hookCount: number;
  collectionCount: number;
}) {
  const singleHooks = hookCount - collectionCount;

  return (
    <section className="rain-scene flex min-h-[min(88svh,44rem)] w-full flex-col items-center justify-center">
      {/* Decorative only — the scene carries no information. */}
      <div className="rain-parallax" aria-hidden="true">
        <div className="rain-haze" />
        <div className="rain-layer rain-layer--1" />
        <div className="rain-layer rain-layer--2" />
        <div className="rain-layer rain-layer--3" />
        <div className="rain-layer rain-layer--4" />
        <div className="rain-layer rain-layer--5" />
      </div>
      <div className="rain-glow" aria-hidden="true" />
      <div className="rain-mist" aria-hidden="true" />

      <div className="relative z-10 flex max-w-3xl flex-col items-center gap-7 px-6 py-24 text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-wide text-sky-100/80 uppercase backdrop-blur-sm">
          <span className="size-1.5 rounded-full bg-sky-300" aria-hidden="true" />
          31 lifecycle events, one directory
        </p>

        <h1 className="bg-gradient-to-b from-white to-sky-200/70 bg-clip-text text-6xl font-semibold tracking-tight text-balance text-transparent sm:text-7xl lg:text-8xl">
          hookhub
        </h1>

        <p className="max-w-xl text-lg text-pretty text-slate-300/90 sm:text-xl">
          Discover open-source hooks for Claude Code. Curated by pull request,
          enriched live from GitHub, so you can tell what is actually maintained.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href="#hooks"
            className="rounded-full bg-white px-7 py-3 font-medium text-slate-900 transition-colors hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sky-300"
          >
            Browse {hookCount} hooks
          </a>
          <a
            href="https://code.claude.com/docs/en/hooks"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-white/20 bg-white/5 px-7 py-3 font-medium text-slate-100 backdrop-blur-sm transition-colors hover:border-white/35 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sky-300"
          >
            What is a hook?
          </a>
        </div>

        <p className="text-sm text-slate-400/80">
          {singleHooks} individual hooks · {collectionCount} curated collections
          · no account required
        </p>
      </div>
    </section>
  );
}
