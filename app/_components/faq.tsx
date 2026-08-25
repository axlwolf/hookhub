/**
 * Frequently asked questions.
 *
 * Native `<details>` with a shared `name` gives an exclusive accordion with no
 * JavaScript: keyboard operable, announced correctly, reachable by find-in-page
 * and deep-linkable, all for free. The open/close easing is a progressive
 * enhancement layered on top in globals.css.
 */
const QUESTIONS: { q: string; a: React.ReactNode }[] = [
  {
    q: "What exactly is a Claude Code hook?",
    a: (
      <>
        A handler you configure in <code className="font-mono">settings.json</code>{" "}
        that Claude Code runs when a lifecycle event fires. The event decides what
        the hook can do: a <code className="font-mono">PreToolUse</code> hook runs
        before a tool call and can <em>block</em> it, while a{" "}
        <code className="font-mono">Stop</code> or{" "}
        <code className="font-mono">Notification</code> hook only reacts after the
        fact. That is why each card lists the events it binds to.
      </>
    ),
  },
  {
    q: "How do I get a hook listed here?",
    a: (
      <>
        Open a pull request against{" "}
        <code className="font-mono">data/hooks.json</code>. There is deliberately
        no submission form — curation is the point, and a diff is easier to review
        than a queue. Add the name, category, a one-sentence description and the{" "}
        <code className="font-mono">owner/name</code> repo, and leave the star
        count out; that part is fetched live.
      </>
    ),
  },
  {
    q: "Are the stars and dates live, or copied in?",
    a: (
      <>
        Live. Each entry is enriched from the GitHub REST API at render time and
        cached for an hour, so the page makes one small burst of requests per
        hour rather than one per visitor. If GitHub is unreachable or rate-limited,
        the card still renders from the registry and simply omits the stats — the
        site never shows an error because of a third party.
      </>
    ),
  },
  {
    q: "What is the difference between a hook and a collection?",
    a: (
      <>
        A hook is a single working hook you can install. A collection is a repo
        that bundles many of them — a toolkit, or a curated &ldquo;awesome&rdquo;
        list. They are labelled differently because conflating them would
        misrepresent the data: a 52k-star index of links is a great resource, but
        it is not a hook.
      </>
    ),
  },
  {
    q: "Do I need a GitHub token to run this locally?",
    a: (
      <>
        Not strictly, but you will want one. Unauthenticated requests are capped at
        60 per hour per IP, which this registry exhausts almost immediately in
        development; authenticated requests get 5,000. Put{" "}
        <code className="font-mono">GITHUB_TOKEN</code> in{" "}
        <code className="font-mono">.env.local</code> — a fine-grained token with{" "}
        <strong>no scopes</strong> is enough, since only public repo data is read.
      </>
    ),
  },
  {
    q: "Are these hooks reviewed for safety?",
    a: (
      <>
        No — and this matters. Entries are curated for relevance, not audited.
        Hooks execute shell commands on your machine with your permissions, every
        time the event fires. Read the source of anything you install, the same way
        you would with any script you found online. Listing here is not an
        endorsement.
      </>
    ),
  },
];

export function Faq() {
  return (
    <section id="faq" className="flex scroll-mt-6 flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
          Questions
        </h2>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">
          What this directory is, and what it is not.
        </p>
      </header>

      <div className="divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10">
        {QUESTIONS.map(({ q, a }) => (
          <details key={q} name="faq" className="faq-item group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left font-medium text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:text-zinc-100">
              {q}
              <span
                aria-hidden="true"
                className="faq-marker shrink-0 text-xl leading-none font-normal text-zinc-400 dark:text-zinc-500"
              >
                +
              </span>
            </summary>
            <p className="pb-5 text-zinc-600 [&_code]:text-[0.9em] dark:text-zinc-400">
              {a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
