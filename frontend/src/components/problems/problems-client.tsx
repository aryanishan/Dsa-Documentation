"use client";

import { CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Filter, Search, Trophy } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { practiceProblems, type ProblemDifficulty } from "@/components/problems/problem-data";
import { cn } from "@/lib/utils";

const allTags = Array.from(new Set(practiceProblems.flatMap((p) => p.tags))).sort();
const ITEMS_PER_PAGE = 50;

const difficultyClass: Record<ProblemDifficulty, string> = {
  Easy: "text-emerald-600 dark:text-emerald-400",
  Medium: "text-amber-600 dark:text-amber-400",
  Hard: "text-rose-500 dark:text-rose-400",
};

const difficultyBg: Record<ProblemDifficulty, string> = {
  Easy: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300",
  Medium: "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300",
  Hard: "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300",
};

export function ProblemsClient() {
  const [query, setQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<ProblemDifficulty | "All">("All");
  const [selectedTag, setSelectedTag] = useState<string>("All");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    setPage(1);
    return practiceProblems.filter((p) => {
      if (selectedDifficulty !== "All" && p.difficulty !== selectedDifficulty) return false;
      if (selectedTag !== "All" && !p.tags.includes(selectedTag)) return false;
      if (query && !p.title.toLowerCase().includes(query.toLowerCase()) && !p.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()))) return false;
      return true;
    });
  }, [query, selectedDifficulty, selectedTag]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const counts = {
    Easy: practiceProblems.filter((p) => p.difficulty === "Easy").length,
    Medium: practiceProblems.filter((p) => p.difficulty === "Medium").length,
    Hard: practiceProblems.filter((p) => p.difficulty === "Hard").length,
  };

  return (
    <div className="mx-auto max-w-[90rem] px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-sm font-semibold text-blue-600 dark:text-blue-400">Practice problems</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-slate-950 sm:text-4xl dark:text-slate-50">
            Sharpen your pattern recognition.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Pick a problem, understand the approach, implement the solution, then move on to the next challenge.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {(["Easy", "Medium", "Hard"] as const).map((d) => (
            <div key={d} className="flex items-center gap-1.5 rounded-xl border border-slate-200/60 bg-white px-3 py-2 text-sm dark:border-slate-800/40 dark:bg-slate-900/40">
              <span className={cn("font-bold", difficultyClass[d])}>{counts[d]}</span>
              <span className="text-slate-500 dark:text-slate-400">{d}</span>
            </div>
          ))}
        </div>
      </header>

      {/* Filters */}
      <section className="mt-8 flex flex-wrap items-center gap-3" aria-label="Filters">
        <div className="relative min-w-[16rem] flex-1 sm:max-w-xs">
          <Search className="absolute left-3.5 top-2.5 size-4 text-slate-400" />
          <Input
            placeholder="Search problems…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Difficulty segmented control */}
        <div className="flex rounded-xl border border-slate-200/60 bg-white p-0.5 dark:border-slate-800/40 dark:bg-slate-900/40">
          {(["All", "Easy", "Medium", "Hard"] as const).map((d) => (
            <button
              key={d}
              onClick={() => setSelectedDifficulty(d)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200",
                selectedDifficulty === d
                  ? "bg-slate-900 text-white shadow-sm dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              )}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="relative">
          <select
            aria-label="Filter by tag"
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="h-10 appearance-none rounded-xl border border-slate-200/60 bg-white py-1 pl-3.5 pr-9 text-sm font-medium text-slate-700 outline-none transition-colors focus:border-blue-400 focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700/60 dark:bg-slate-900/50 dark:text-slate-200"
          >
            <option value="All">All tags</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-3 size-4 text-slate-400" />
        </div>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          {filtered.length} problem{filtered.length !== 1 ? "s" : ""}
        </p>
      </section>

      {/* Table */}
      <section className="mt-6">
        <div className="overflow-hidden rounded-2xl border border-slate-200/60 bg-white shadow-subtle dark:border-slate-800/40 dark:bg-slate-900/30">
          {/* Table header */}
          <div className="hidden border-b border-slate-100 bg-slate-50/80 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:grid sm:grid-cols-[3rem_1fr_5.5rem_1fr_4.5rem] sm:gap-4 dark:border-slate-800/40 dark:bg-slate-950/50 dark:text-slate-500">
            <span>#</span>
            <span>Title</span>
            <span>Difficulty</span>
            <span>Tags</span>
            <span className="text-right">Acceptance</span>
          </div>

          {paginated.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <Filter className="mx-auto size-8 text-slate-300 dark:text-slate-600" />
              <p className="mt-3 font-display font-medium text-slate-700 dark:text-slate-200">No problems match your filters.</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Try broadening your search or removing a filter.</p>
            </div>
          ) : (
            paginated.map((problem, idx) => (
              <Link
                key={problem.slug}
                href={`/problems/${problem.slug}`}
                className={cn(
                  "group flex flex-col gap-2 border-b border-slate-100/80 px-5 py-3.5 transition-colors duration-150 hover:bg-blue-50/30 sm:grid sm:grid-cols-[3rem_1fr_5.5rem_1fr_4.5rem] sm:items-center sm:gap-4 dark:border-slate-800/30 dark:hover:bg-blue-950/10",
                  idx % 2 === 1 && "bg-slate-50/30 dark:bg-slate-900/20"
                )}
              >
                <span className="font-mono text-xs font-medium text-slate-400 dark:text-slate-500">{problem.number}</span>
                <span className="flex items-center gap-2.5">
                  {problem.solved ? (
                    <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                  ) : (
                    <span className="size-4 shrink-0 rounded-full border-2 border-slate-300/60 dark:border-slate-600/60" />
                  )}
                  <span className="font-medium text-slate-900 transition-colors duration-150 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                    {problem.title}
                  </span>
                </span>
                <span className={cn("inline-flex w-fit text-xs font-bold", difficultyClass[problem.difficulty])}>
                  {problem.difficulty}
                </span>
                <span className="flex flex-wrap gap-1.5">
                  {problem.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="rounded-md border border-slate-200/60 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:border-slate-700/40 dark:text-slate-400">
                      {tag}
                    </span>
                  ))}
                  {problem.tags.length > 3 && (
                    <span className="text-[10px] font-medium text-slate-400">+{problem.tags.length - 3}</span>
                  )}
                </span>
                <span className="text-right text-xs font-medium text-slate-400 dark:text-slate-500">{problem.acceptance}%</span>
              </Link>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex size-9 items-center justify-center rounded-lg border border-slate-200/60 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800/40 dark:bg-slate-900/40 dark:text-slate-400"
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
                    onClick={() => setPage(pageNum)}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg text-sm font-medium transition-all duration-200",
                      page === pageNum
                        ? "bg-slate-900 text-white shadow-sm dark:bg-slate-100 dark:text-slate-900"
                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                    )}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex size-9 items-center justify-center rounded-lg border border-slate-200/60 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800/40 dark:bg-slate-900/40 dark:text-slate-400"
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
