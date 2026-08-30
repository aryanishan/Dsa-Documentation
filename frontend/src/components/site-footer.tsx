import { BookOpen, Code2, Github, Trophy, Twitter } from "lucide-react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="relative border-t border-slate-200/60 bg-gradient-to-b from-white to-slate-50 dark:border-slate-800/40 dark:from-slate-950 dark:to-slate-950/80">
      {/* Subtle top gradient line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />

      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 py-12 md:grid-cols-[1.5fr_repeat(3,.8fr)]">
          {/* Brand */}
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5 font-display font-bold text-slate-950 dark:text-slate-50">
              <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 text-white shadow-sm">
                <BookOpen className="size-3.5" />
              </span>
              AlgoNotes
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-slate-500 dark:text-slate-400">
              A focused workspace for learning concepts, writing code, and building interview-ready instincts.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a href="#" className="text-slate-400 transition-colors hover:text-slate-600 dark:hover:text-slate-300" aria-label="Twitter"><Twitter className="size-4" /></a>
              <a href="#" className="text-slate-400 transition-colors hover:text-slate-600 dark:hover:text-slate-300" aria-label="GitHub"><Github className="size-4" /></a>
            </div>
          </div>

          {/* Learn */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">Learn</p>
            <div className="mt-4 grid gap-2.5 text-sm">
              <Link href="/docs/arrays" className="text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-50">Documentation</Link>
              <Link href="/roadmap" className="text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-50">Roadmap</Link>
              <Link href="/search" className="text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-50">Search topics</Link>
            </div>
          </div>

          {/* Practice */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">Practice</p>
            <div className="mt-4 grid gap-2.5 text-sm">
              <Link href="/playground" className="inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-50"><Code2 className="size-3.5" /> Playground</Link>
              <Link href="/problems" className="inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-50"><Trophy className="size-3.5" /> Problems</Link>
              <Link href="/bookmarks" className="text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-50">Bookmarks</Link>
            </div>
          </div>

          {/* Account */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">Account</p>
            <div className="mt-4 grid gap-2.5 text-sm">
              <Link href="/login" className="text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-50">Sign in</Link>
              <Link href="/register" className="text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-50">Create account</Link>
              <Link href="/about" className="text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-50">About</Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-200/60 py-6 dark:border-slate-800/40">
          <p className="text-center text-xs text-slate-400 dark:text-slate-500">
            &copy; {new Date().getFullYear()} AlgoNotes. Built for deliberate practice, quick revision, and better interviews.
          </p>
        </div>
      </div>
    </footer>
  );
}
