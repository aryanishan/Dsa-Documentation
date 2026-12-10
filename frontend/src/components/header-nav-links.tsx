"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/docs/arrays", matchPrefix: "/docs", label: "Documentation" },
  { href: "/roadmap", matchPrefix: "/roadmap", label: "Roadmap" },
  { href: "/playground", matchPrefix: "/playground", label: "Playground" },
  { href: "/problems", matchPrefix: "/problems", label: "Problems" },
  { href: "/ai-coach", matchPrefix: "/ai-coach", label: "AI Coach" },
];

export function HeaderNavLinks() {
  const pathname = usePathname();

  return (
    <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
      {NAV_ITEMS.map(({ href, matchPrefix, label }) => {
        const active = pathname === matchPrefix || pathname.startsWith(`${matchPrefix}/`);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "relative rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors duration-150",
              active
                ? "text-zinc-950 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
            )}
          >
            {active && (
              <motion.span
                layoutId="header-active-pill"
                transition={{ type: "spring", stiffness: 460, damping: 34 }}
                className="absolute inset-0 rounded-lg bg-zinc-100 dark:bg-zinc-800/80"
              />
            )}
            <span className="relative z-10">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
