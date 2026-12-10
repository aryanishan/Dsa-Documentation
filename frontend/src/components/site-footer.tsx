import { Code2, Sparkles, Trophy } from "lucide-react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-[#09090b]">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 py-12 md:grid-cols-[1.6fr_repeat(3,1fr)]">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-display font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
            >
              <span className="grid size-7 place-items-center rounded-lg border border-zinc-200 bg-zinc-950 text-white dark:border-zinc-700 dark:bg-white dark:text-zinc-950">
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M8 7l-4 5 4 5" />
                  <path d="M16 7l4 5-4 5" />
                  <path d="M13 5l-2 14" />
                </svg>
              </span>
              AlgoNotes
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-zinc-500 dark:text-zinc-400">
              Engineering-grade DSA documentation, fast multi-language execution, and grounded AI coaching in one workspace.
            </p>
          </div>

          {/* Learn */}
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
              Learn
            </p>
            <div className="mt-4 grid gap-2.5 text-sm">
              <Link href="/docs/arrays" className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50">
                Documentation
              </Link>
              <Link href="/roadmap" className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50">
                Roadmap
              </Link>
              <Link href="/search" className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50">
                Search topics
              </Link>
            </div>
          </div>

          {/* Practice */}
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
              Workspace
            </p>
            <div className="mt-4 grid gap-2.5 text-sm">
              <Link href="/playground" className="inline-flex items-center gap-1.5 text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50">
                <Code2 className="size-3.5 text-zinc-400" /> Playground
              </Link>
              <Link href="/problems" className="inline-flex items-center gap-1.5 text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50">
                <Trophy className="size-3.5 text-zinc-400" /> Problems
              </Link>
              <Link href="/ai-coach" className="inline-flex items-center gap-1.5 text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50">
                <Sparkles className="size-3.5 text-zinc-400" /> AI Coach
              </Link>
            </div>
          </div>

          {/* Account */}
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
              Account
            </p>
            <div className="mt-4 grid gap-2.5 text-sm">
              <Link href="/dashboard" className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50">
                Dashboard
              </Link>
              <Link href="/profile" className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50">
                Profile
              </Link>
              <Link href="/about" className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50">
                About
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-zinc-200/80 py-6 text-xs text-zinc-400 sm:flex-row dark:border-zinc-800/80 dark:text-zinc-500">
          <p>&copy; {new Date().getFullYear()} AlgoNotes.</p>
          <p className="font-mono text-[11px]">Built for deliberate practice and technical mastery.</p>
        </div>
      </div>
    </footer>
  );
}
