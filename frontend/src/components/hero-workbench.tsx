"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Cpu, Play, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { cn } from "@/lib/utils";

type LangKey = "cpp" | "python" | "ts";

const SAMPLES: Record<
  LangKey,
  {
    label: string;
    file: string;
    runtime: string;
    code: string[];
  }
> = {
  cpp: {
    label: "C++",
    file: "two_sum.cpp",
    runtime: "35 ms",
    code: [
      "unordered_map<int, int> seen;",
      "for (int i = 0; i < nums.size(); ++i) {",
      "  int need = target - nums[i];",
      "  if (seen.count(need)) return {seen[need], i};",
      "  seen[nums[i]] = i;",
      "}",
    ],
  },
  python: {
    label: "Python",
    file: "two_sum.py",
    runtime: "63 ms",
    code: [
      "seen: dict[int, int] = {}",
      "for i, x in enumerate(nums):",
      "    need = target - x",
      "    if need in seen:",
      "        return [seen[need], i]",
      "    seen[x] = i",
    ],
  },
  ts: {
    label: "TypeScript",
    file: "two_sum.ts",
    runtime: "54 ms",
    code: [
      "const seen = new Map<number, number>();",
      "for (let i = 0; i < nums.length; i++) {",
      "  const need = target - nums[i];",
      "  if (seen.has(need)) return [seen.get(need)!, i];",
      "  seen.set(nums[i], i);",
      "}",
    ],
  },
};

const LANG_ORDER: LangKey[] = ["cpp", "python", "ts"];

export function HeroWorkbench() {
  const [lang, setLang] = useState<LangKey>("cpp");
  const active = SAMPLES[lang];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full"
    >
      <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-elevated dark:border-zinc-800 dark:bg-[#101013]">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 bg-zinc-50/80 px-4 py-2.5 dark:border-zinc-800/80 dark:bg-zinc-900/70">
          <div className="flex items-center gap-2">
            <Cpu className="size-3.5 text-blue-600 dark:text-blue-400" />
            <span className="font-mono text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {active.file}
            </span>
          </div>

          <div className="flex items-center rounded-lg border border-zinc-200/80 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-950">
            {LANG_ORDER.map((key) => {
              const selected = lang === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setLang(key)}
                  className={cn(
                    "relative rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors",
                    selected
                      ? "text-zinc-950 dark:text-white"
                      : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200",
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="hero-workbench-lang"
                      transition={{ type: "spring", stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-md bg-zinc-100 shadow-subtle dark:bg-zinc-800"
                    />
                  )}
                  <span className="relative z-10">{SAMPLES[key].label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Code surface */}
        <div className="bg-zinc-950 px-4 py-4 font-mono text-[12.5px] leading-6 text-zinc-200">
          <AnimatePresence mode="wait">
            <motion.div
              key={lang}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="space-y-0.5"
            >
              {active.code.map((line, index) => (
                <div key={index} className="flex gap-4">
                  <span className="w-4 select-none text-right text-zinc-600">
                    {index + 1}
                  </span>
                  <span className="whitespace-pre text-zinc-100">{line}</span>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Status strip */}
        <div className="grid grid-cols-3 divide-x divide-zinc-200/80 border-t border-zinc-200/80 bg-zinc-50/60 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="px-3.5 py-2.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Time
            </p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              O(n)
            </p>
          </div>
          <div className="px-3.5 py-2.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Space
            </p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              O(n)
            </p>
          </div>
          <div className="px-3.5 py-2.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Latency
            </p>
            <p className="mt-0.5 flex items-center gap-1 font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-3.5" /> {active.runtime}
            </p>
          </div>
        </div>

        {/* Action footer */}
        <div className="flex items-center justify-between gap-3 border-t border-zinc-200/80 px-4 py-3 dark:border-zinc-800">
          <Link
            href="/problems/two-sum"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 transition-colors hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400"
          >
            <Play className="size-3.5 fill-current text-blue-600 dark:text-blue-400" />
            Solve Two Sum
            <ArrowUpRight className="size-3.5 text-zinc-400" />
          </Link>
          <Link
            href="/ai-coach"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700"
          >
            <Sparkles className="size-3 text-blue-500" /> AI Coach
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
