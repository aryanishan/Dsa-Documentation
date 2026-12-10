import { BookOpen, Code2, Menu, Route, Sparkles, Trophy, X } from "lucide-react";
import Link from "next/link";

import { HeaderAuthControls } from "@/components/header-auth-controls";
import { HeaderNavLinks } from "@/components/header-nav-links";
import { SearchDialog } from "@/components/search-dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SearchDocument } from "@/types/docs";

export function SiteHeader({ documents }: { documents: SearchDocument[] }) {
  const mobileNavigation = [
    { href: "/docs/arrays", label: "Documentation", icon: BookOpen },
    { href: "/roadmap", label: "Roadmap", icon: Route },
    { href: "/playground", label: "Playground", icon: Code2 },
    { href: "/problems", label: "Problems", icon: Trophy },
    { href: "/ai-coach", label: "AI Coach", icon: Sparkles },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-[#09090b]/85">
      <div className="mx-auto flex h-15 max-w-[90rem] items-center gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 font-display font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
          aria-label="AlgoNotes home"
        >
          <span className="grid size-8 place-items-center rounded-lg border border-zinc-200 bg-zinc-950 text-white shadow-subtle transition-transform duration-200 group-hover:scale-105 dark:border-zinc-700 dark:bg-white dark:text-zinc-950">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 7l-4 5 4 5" />
              <path d="M16 7l4 5-4 5" />
              <path d="M13 5l-2 14" />
            </svg>
          </span>
          <span className="text-[15px]">AlgoNotes</span>
        </Link>

        {/* Desktop Nav with Framer Motion active indicator */}
        <HeaderNavLinks />

        {/* Right section */}
        <div className="ml-auto flex items-center gap-1.5">
          <SearchDialog documents={documents} />
          <ThemeToggle />
          <HeaderAuthControls variant="desktop" />

          {/* Mobile menu */}
          <details className="group relative lg:hidden">
            <summary
              className="flex size-9 cursor-pointer list-none items-center justify-center rounded-lg border border-transparent text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              aria-label="Open navigation"
            >
              <Menu className="size-4 group-open:hidden" />
              <X className="hidden size-4 group-open:block" />
            </summary>
            <nav
              className="absolute right-0 top-11 w-56 overflow-hidden rounded-xl border border-zinc-200 bg-white/95 p-1.5 shadow-elevated backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/95"
              aria-label="Mobile navigation"
            >
              {mobileNavigation.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                  href={href}
                >
                  <Icon className="size-4 text-zinc-400" /> {label}
                </Link>
              ))}
              <div className="my-1.5 border-t border-zinc-200 dark:border-zinc-800" />
              <HeaderAuthControls variant="mobile" />
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
