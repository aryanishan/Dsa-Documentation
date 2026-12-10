"use client";

import { motion } from "framer-motion";
import { CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Filter, FlaskConical, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { FadeIn } from "@/components/motion-primitives";
import { practiceProblems, type ProblemDifficulty } from "@/components/problems/problem-data";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const allTags = Array.from(new Set(practiceProblems.flatMap((p) => p.tags))).sort();
const ITEMS_PER_PAGE = 50;

const difficultyClass: Record<ProblemDifficulty, string> = {
  Easy: "text-emerald-600 dark:text-emerald-400",
  Medium: "text-amber-600 dark:text-amber-400",
  Hard: "text-rose-600 dark:text-rose-400",
};

export function ProblemsClient() {
  const [query, setQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<ProblemDifficulty | "All">("All");
  const [selectedTag, setSelectedTag] = useState<string>("All");
  const [onlyWithTests, setOnlyWithTests] = useState(false);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    setPage(1);
    return practiceProblems.filter((p) => {
      if (selectedDifficulty !== "All" && p.difficulty !== selectedDifficulty) return false;
      if (selectedTag !== "All" && !p.tags.includes(selectedTag)) return false;
      if (onlyWithTests && !(p.testCases && p.testCases.length > 0)) return false;
      if (
        query &&
        !p.title.toLowerCase().includes(query.toLowerCase()) &&
        !String(p.number).includes(query.trim()) &&
        !p.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()))
      ) {
        return false;
      }
      return true;
    });
  }, [query, selectedDifficulty, selectedTag, onlyWithTests]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const counts = useMemo(
    () => ({
      Easy: practiceProblems.filter((p) => p.difficulty === "Easy").length,
      Medium: practiceProblems.filter((p) => p.difficulty === "Medium").length,
      Hard: practiceProblems.filter((p) => p.difficulty === "Hard").length,
      Curated: practiceProblems.filter((p) => (p.testCases?.length ?? 0) > 0).length,
    }),
    [],
  );

  return (
    <div className="mx-auto max-w-[90rem] px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <FadeIn>
        <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
              Practice Catalog
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-zinc-950 sm:text-4xl dark:text-zinc-50">
              Sharpen your pattern recognition.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Pick a problem, inspect examples, run against test cases, and receive automatic AI feedback when a run fails.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(["Easy", "Medium", "Hard"] as const).map((d) => (
              <div
                key={d}
                className="flex items-center gap-2 rounded-xl border border-zinc-200/90 bg-white px-3 py-2 text-xs shadow-subtle dark:border-zinc-800 dark:bg-[#101013]"
              >
                <span className={cn("font-mono font-bold tabular-nums", difficultyClass[d])}>{counts[d]}</span>
                <span className="text-zinc-500 dark:text-zinc-400">{d}</span>
              </div>
            ))}
          </div>
        </header>
      </FadeIn>

      {/* Filters */}
      <section className="mt-8 flex flex-wrap items-center gap-3" aria-label="Filters">
        <div className="relative min-w-[16rem] flex-1 sm:max-w-xs">
          <Search className="absolute left-3.5 top-3 size-4 text-zinc-400" />
          <Input
            placeholder="Search by title, #, or tag…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Animated Difficulty segmented control */}
        <div className="flex rounded-xl border border-zinc-200/90 bg-zinc-100/70 p-1 dark:border-zinc-800 dark:bg-zinc-900">
          {(["All", "Easy", "Medium", "Hard"] as const).map((d) => {
            const active = selectedDifficulty === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDifficulty(d)}
                className={cn(
                  "relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "text-zinc-950 dark:text-white"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="problems-diff-tab"
                    transition={{ type: "spring", stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-subtle dark:bg-zinc-800"
                  />
                )}
                <span className="relative z-10">{d}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setOnlyWithTests((v) => !v)}
          className={cn(
            "inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors",
            onlyWithTests
              ? "border-blue-500/40 bg-blue-50 text-blue-700 dark:border-blue-500/40 dark:bg-blue-950/30 dark:text-blue-300"
              : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900",
          )}
        >
          <FlaskConical className="size-3.5" />
          With test suite ({counts.Curated})
        </button>

        <div className="relative">
          <select
            aria-label="Filter by tag"
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="h-10 appearance-none rounded-xl border border-zinc-200 bg-white py-1 pl-3.5 pr-9 text-xs font-medium text-zinc-700 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <option value="All">All tags</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-3 size-4 text-zinc-400" />
        </div>

        <p className="ml-auto font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
          {filtered.length} problem{filtered.length !== 1 ? "s" : ""}
        </p>
      </section>

      {/* Table */}
      <section className="mt-6">
        <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-subtle dark:border-zinc-800 dark:bg-[#101013]">
          <div className="hidden border-b border-zinc-200/80 bg-zinc-50/80 px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400 sm:grid sm:grid-cols-[3.5rem_1fr_5.5rem_1fr_5rem] sm:gap-4 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-500">
            <span>#</span>
            <span>Title</span>
            <span>Difficulty</span>
            <span>Tags</span>
            <span className="text-right">Accept.</span>
          </div>

          {paginated.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <Filter className="mx-auto size-8 text-zinc-300 dark:text-zinc-700" />
              <p className="mt-3 font-display font-medium text-zinc-700 dark:text-zinc-200">
                No problems match your filters.
              </p>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Try broadening your search or removing a filter.
              </p>
            </div>
          ) : (
            paginated.map((problem) => (
              <Link
                key={problem.slug}
                href={`/problems/${problem.slug}`}
                className="group flex flex-col gap-2 border-b border-zinc-100 px-5 py-3.5 transition-colors duration-150 last:border-b-0 hover:bg-zinc-50/90 sm:grid sm:grid-cols-[3.5rem_1fr_5.5rem_1fr_5rem] sm:items-center sm:gap-4 dark:border-zinc-800/60 dark:hover:bg-zinc-900/50"
              >
                <span className="font-mono text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
                  {problem.number}
                </span>
                <span className="flex min-w-0 items-center gap-2.5">
                  {problem.solved ? (
                    <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                  ) : (
                    <span className="size-3.5 shrink-0 rounded-full border border-zinc-300 dark:border-zinc-700" />
                  )}
                  <span className="truncate font-medium text-zinc-900 transition-colors group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                    {problem.title}
                  </span>
                  {(problem.testCaseCount ?? problem.testCases?.length ?? 0) > 0 && (
                    <span
                      title={`${problem.testCaseCount ?? problem.testCases?.length} automated test cases`}
                      className="inline-flex shrink-0 items-center gap-1 rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300"
                    >
                      <FlaskConical className="size-2.5" /> {problem.testCaseCount ?? problem.testCases?.length}
                    </span>
                  )}
                </span>
                <span className={cn("inline-flex w-fit font-mono text-xs font-semibold", difficultyClass[problem.difficulty])}>
                  {problem.difficulty}
                </span>
                <span className="flex flex-wrap gap-1.5">
                  {problem.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-zinc-200/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400"
                    >
                      {tag}
                    </span>
                  ))}
                  {problem.tags.length > 3 && (
                    <span className="font-mono text-[10px] text-zinc-400">+{problem.tags.length - 3}</span>
                  )}
                </span>
                <span className="text-right font-mono text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
                  {problem.acceptance}%
                </span>
              </Link>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex size-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
              >
                <ChevronLeft className="size-4" />
              </button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 7) {
                  pageNum = i + 1;
                } else if (page <= 4) {
                  pageNum = i + 1;
                } else if (page >= totalPages - 3) {
                  pageNum = totalPages - 6 + i;
                } else {
                  pageNum = page - 3 + i;
                }
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg font-mono text-xs font-medium transition-colors",
                      page === pageNum
                        ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                        : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800",
                    )}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex size-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
