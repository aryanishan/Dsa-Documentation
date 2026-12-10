import { BookOpen, Code2, LayoutDashboard, LogIn, Menu, Route, Sparkles, Trophy, X } from "lucide-react";
import Link from "next/link";

import { SearchDialog } from "@/components/search-dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SearchDocument } from "@/types/docs";

export function SiteHeader({ documents }: { documents: SearchDocument[] }) {
  const navigation = [
    { href: "/docs/arrays", label: "Documentation", icon: BookOpen },
    { href: "/roadmap", label: "Roadmap", icon: Route },
    { href: "/playground", label: "Playground", icon: Code2 },
    { href: "/problems", label: "Problems", icon: Trophy },
    { href: "/ai-coach", label: "AI Coach", icon: Sparkles },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/80 backdrop-blur-2xl backdrop-saturate-150 dark:border-slate-800/40 dark:bg-slate-950/70">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-2.5 font-display font-bold tracking-tight text-slate-950 dark:text-slate-50" aria-label="AlgoNotes home">
          <span className="relative grid size-8 place-items-center rounded-lg bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25 transition-transform duration-200 group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-indigo-500/30">
            <BookOpen className="size-4" />
          </span>
          <span className="text-[15px]">AlgoNotes</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="ml-8 hidden items-center gap-0.5 lg:flex" aria-label="Primary navigation">
          {navigation.map(({ href, label }) => (
            <Link
              key={href}
              className="rounded-lg px-3.5 py-2 text-[13px] font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100/80 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-50"
              href={href}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Right section */}
        <div className="ml-auto flex items-center gap-1.5">
          <SearchDialog documents={documents} />
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100/80 hover:text-slate-950 md:flex dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-50"
          >
            <LogIn className="size-3.5" /> Sign in
          </Link>
          <Link
            href="/dashboard"
            className="hidden items-center gap-1.5 rounded-lg bg-gradient-to-b from-blue-500 to-blue-600 px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm shadow-blue-500/20 transition-all duration-200 hover:shadow-md hover:shadow-blue-500/25 hover:-translate-y-px xl:flex"
          >
            <LayoutDashboard className="size-3.5" /> Dashboard
          </Link>

          {/* Mobile menu */}
          <details className="relative lg:hidden group">
            <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-lg transition-colors hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Open navigation">
              <Menu className="size-4 group-open:hidden" />
              <X className="size-4 hidden group-open:block" />
            </summary>
            <nav className="absolute right-0 top-12 w-56 overflow-hidden rounded-xl border border-slate-200/80 bg-white/95 p-1.5 shadow-elevated backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-900/95" aria-label="Mobile navigation">
              {navigation.map(({ href, label, icon: Icon }) => (
                <Link key={href} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100/80 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-slate-50" href={href}>
                  <Icon className="size-4 text-slate-400" /> {label}
                </Link>
              ))}
              <div className="my-1.5 border-t border-slate-200/80 dark:border-slate-800/60" />
              <Link className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-slate-800/60" href="/login"><LogIn className="size-4 text-slate-400" /> Sign in</Link>
              <Link className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-slate-800/60" href="/dashboard"><LayoutDashboard className="size-4 text-slate-400" /> Dashboard</Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
