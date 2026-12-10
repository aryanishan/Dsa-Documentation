"use client";

import Editor from "@monaco-editor/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  FileText,
  FlaskConical,
  History,
  Lightbulb,
  ListChecks,
  LoaderCircle,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  practiceProblems,
  type PracticeLanguage,
  type PracticeProblem,
} from "@/components/problems/problem-data";
import {
  PROBLEM_HARNESS_SPECS,
  wrapSolutionForExecution,
} from "@/components/problems/problem-harness";
import { Button } from "@/components/ui/button";
import { EditorAppearancePopover } from "@/components/ui/editor-appearance-popover";
import { useEditorPreferences } from "@/components/ui/use-editor-preferences";
import {
  ApiError,
  api,
  type AiFeedbackResponse,
  type BatchJudgeResponse,
} from "@/lib/api";
import {
  getAccountSession,
  isProblemBookmarked,
  isProblemSolved,
  markProblemSolved,
  recordProblemActivity,
  toggleProblemBookmark,
} from "@/lib/user-session";
import { cn } from "@/lib/utils";

type LeftTab = "description" | "editorial" | "submissions";
type BottomTab = "testcase" | "result";
type Verdict = "idle" | "running" | "accepted" | "wrong_answer" | "error";

type SampleCaseResult = {
  index: number;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  statusDescription: string;
  time: string | null;
};

type SessionSubmission = {
  id: string;
  mode: "run" | "submit";
  language: PracticeLanguage;
  statusDescription: string;
  passed: number;
  total: number;
  runtimeMs: number | null;
  verdict: Verdict;
  createdAt: string;
};

const languageKeys: PracticeLanguage[] = ["JavaScript", "Python", "C++", "Java"];

const monacoLanguageMap: Record<PracticeLanguage, string> = {
  JavaScript: "javascript",
  Python: "python",
  "C++": "cpp",
  Java: "java",
};

const languageApiMap: Record<PracticeLanguage, string> = {
  JavaScript: "javascript",
  Python: "python",
  "C++": "cpp",
  Java: "java",
};

const difficultyStyles = {
  Easy: "text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/60",
  Medium: "text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60",
  Hard: "text-rose-600 bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/60",
};

const tagDocLinks: Record<string, { slug: string; label: string }> = {
  Array: { slug: "arrays", label: "Arrays" },
  String: { slug: "strings", label: "Strings" },
  "Hash Table": { slug: "hashing", label: "Hashing" },
  Stack: { slug: "stack", label: "Stack" },
  Queue: { slug: "queue", label: "Queue" },
  "Linked List": { slug: "linked-lists", label: "Linked Lists" },
  "Binary Search": { slug: "binary-search", label: "Binary Search" },
  Tree: { slug: "trees", label: "Trees" },
  "Binary Tree": { slug: "trees", label: "Trees" },
  "Binary Search Tree": { slug: "binary-search-trees", label: "Binary Search Trees" },
  Graph: { slug: "graphs", label: "Graphs" },
  "Depth-First Search": { slug: "graphs", label: "Graphs (DFS)" },
  "Breadth-First Search": { slug: "graphs", label: "Graphs (BFS)" },
  "Dynamic Programming": { slug: "dynamic-programming", label: "Dynamic Programming" },
  Greedy: { slug: "greedy-algorithms", label: "Greedy Algorithms" },
  Recursion: { slug: "recursion", label: "Recursion" },
  "Sliding Window": { slug: "arrays", label: "Sliding Window" },
  "Two Pointers": { slug: "arrays", label: "Two Pointers" },
  "Prefix Sum": { slug: "arrays", label: "Prefix Sum" },
  "Bit Manipulation": { slug: "bit-manipulation", label: "Bit Manipulation" },
  Trie: { slug: "tries", label: "Tries" },
  "Union Find": { slug: "disjoint-set-union", label: "Disjoint Set Union" },
  Heap: { slug: "heap", label: "Heap" },
  Math: { slug: "mathematics", label: "Mathematics" },
};

function normalizeOutput(value: string | null | undefined): string {
  return (value ?? "").replace(/\r\n/g, "\n").trim();
}

export function ProblemWorkspace({ problem }: { problem: PracticeProblem }) {
  const sampleCases = useMemo(
    () => (problem.testCases ?? []).filter((tc) => !tc.isHidden),
    [problem.testCases],
  );
  const totalJudgeCount = problem.testCaseCount ?? problem.testCases?.length ?? 0;

  const { prevProblem, nextProblem } = useMemo(() => {
    const idx = practiceProblems.findIndex((p) => p.slug === problem.slug);
    return {
      prevProblem: idx > 0 ? practiceProblems[idx - 1] : null,
      nextProblem: idx >= 0 && idx < practiceProblems.length - 1 ? practiceProblems[idx + 1] : null,
    };
  }, [problem.slug]);

  const relatedDocLinks = useMemo(() => {
    const seen = new Set<string>();
    const items: Array<{ slug: string; label: string }> = [];
    for (const tag of problem.tags) {
      const mapped = tagDocLinks[tag];
      if (mapped && !seen.has(mapped.slug)) {
        seen.add(mapped.slug);
        items.push(mapped);
      }
    }
    return items.slice(0, 4);
  }, [problem.tags]);

  const [language, setLanguage] = useState<PracticeLanguage>("JavaScript");
  const [code, setCode] = useState(problem.starterCode.JavaScript);

  // Split pane sizing
  const containerRef = useRef<HTMLDivElement>(null);
  const rightPaneRef = useRef<HTMLDivElement>(null);
  const [leftWidthPct, setLeftWidthPct] = useState(46);
  const [editorHeightPct, setEditorHeightPct] = useState(60);
  const [draggingAxis, setDraggingAxis] = useState<"x" | "y" | null>(null);

  // Tabs & case state
  const [leftTab, setLeftTab] = useState<LeftTab>("description");
  const [bottomTab, setBottomTab] = useState<BottomTab>("testcase");
  const [selectedCaseIdx, setSelectedCaseIdx] = useState<number>(0); // sampleCases.length === Custom
  const [customInput, setCustomInput] = useState<string>(() => sampleCases[0]?.input ?? "");

  // Execution state
  const [verdict, setVerdict] = useState<Verdict>("idle");
  const [activeAction, setActiveAction] = useState<"run" | "submit" | null>(null);
  const [statusLabel, setStatusLabel] = useState<string | null>(null);
  const [consoleOutput, setConsoleOutput] = useState<string>("");
  const [executionTime, setExecutionTime] = useState<string | null>(null);
  const [sampleResults, setSampleResults] = useState<SampleCaseResult[]>([]);
  const [activeResultCaseIdx, setActiveResultCaseIdx] = useState<number>(0);
  const [batchResult, setBatchResult] = useState<BatchJudgeResponse | null>(null);
  const [submissions, setSubmissions] = useState<SessionSubmission[]>([]);

  // Workspace utilities
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [solved, setSolved] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);

  // AI Feedback
  const [aiFeedback, setAiFeedback] = useState<AiFeedbackResponse | null>(null);
  const [aiFeedbackLoading, setAiFeedbackLoading] = useState(false);
  const [aiFeedbackError, setAiFeedbackError] = useState<string | null>(null);

  const {
    preferences: editorPrefs,
    resolvedFontFamily,
    handleBeforeMount,
    updatePreferences: updateEditorPrefs,
  } = useEditorPreferences();

  useEffect(() => {
    setBookmarked(isProblemBookmarked(problem.slug));
    setSolved(isProblemSolved(problem.slug));
    recordProblemActivity({ slug: problem.slug, title: problem.title, action: "opened" });
  }, [problem.slug, problem.title]);

  // Pointer drag handlers for split panes
  useEffect(() => {
    if (!draggingAxis) return;

    const onPointerMove = (event: PointerEvent) => {
      if (draggingAxis === "x" && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const pct = ((event.clientX - rect.left) / rect.width) * 100;
        setLeftWidthPct(Math.min(70, Math.max(28, pct)));
      } else if (draggingAxis === "y" && rightPaneRef.current) {
        const rect = rightPaneRef.current.getBoundingClientRect();
        const pct = ((event.clientY - rect.top) / rect.height) * 100;
        setEditorHeightPct(Math.min(82, Math.max(30, pct)));
      }
    };

    const onPointerUp = () => setDraggingAxis(null);

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [draggingAxis]);

  function switchLanguage(next: PracticeLanguage) {
    setLanguage(next);
    setCode(problem.starterCode[next]);
  }

  async function requestAiFeedback(params: {
    token: string;
    statusId: number;
    statusDescription: string;
    stdout: string | null;
    stderr: string | null;
    compileOutput: string | null;
    sourceCode: string;
  }) {
    setAiFeedbackLoading(true);
    setAiFeedbackError(null);
    try {
      const feedback = await api.ai.feedback(
        {
          problemTitle: problem.title,
          problemSlug: problem.slug,
          tags: problem.tags,
          language: languageApiMap[language],
          sourceCode: params.sourceCode,
          statusId: params.statusId,
          statusDescription: params.statusDescription,
          stdout: params.stdout,
          stderr: params.stderr,
          compileOutput: params.compileOutput,
        },
        params.token,
      );
      setAiFeedback(feedback);
    } catch (err) {
      setAiFeedbackError(err instanceof ApiError ? err.message : "Could not load AI feedback.");
    } finally {
      setAiFeedbackLoading(false);
    }
  }

  function triggerAiFeedbackIfEligible(payload: {
    statusId: number;
    statusDescription: string;
    stdout: string | null;
    stderr: string | null;
    compileOutput: string | null;
  }) {
    const session = getAccountSession();
    if (
      session &&
      session.mode === "remote" &&
      session.token &&
      payload.statusId >= 5 &&
      payload.statusId <= 12
    ) {
      void requestAiFeedback({
        token: session.token,
        ...payload,
        sourceCode: code,
      });
    }
  }

  async function handleRun() {
    if (!code.trim()) {
      setBottomTab("result");
      setVerdict("error");
      setStatusLabel("Error");
      setConsoleOutput("Write some code before running.");
      return;
    }

    setBottomTab("result");
    setActiveAction("run");
    setVerdict("running");
    setStatusLabel("Running");
    setConsoleOutput("");
    setSampleResults([]);
    setBatchResult(null);
    setAiFeedback(null);
    setAiFeedbackError(null);
    setAiFeedbackLoading(false);

    const isCustomMode = sampleCases.length === 0 || selectedCaseIdx >= sampleCases.length;
    const runnableSource = wrapSolutionForExecution(problem.slug, language, code);

    try {
      if (isCustomMode) {
        const t0 = performance.now();
        const res = await api.code.execute({
          language: languageApiMap[language],
          sourceCode: runnableSource,
          stdin: customInput,
        });
        const elapsedMs = Math.round(performance.now() - t0);
        const failed = res.status.id !== 3;
        const out = failed
          ? res.compileOutput || res.stderr || res.stdout || `Finished: ${res.status.description}`
          : res.stdout || res.stderr || res.compileOutput || `Finished: ${res.status.description}`;

        setVerdict(failed ? "error" : "accepted");
        setStatusLabel(res.status.description);
        setConsoleOutput(out);
        setExecutionTime(res.time ? `${res.time} s` : `${elapsedMs} ms`);

        if (failed) {
          triggerAiFeedbackIfEligible({
            statusId: res.status.id,
            statusDescription: res.status.description,
            stdout: res.stdout,
            stderr: res.stderr,
            compileOutput: res.compileOutput,
          });
        }
        return;
      }

      const results: SampleCaseResult[] = [];
      let firstStatus5To12: {
        statusId: number;
        statusDescription: string;
        stdout: string | null;
        stderr: string | null;
        compileOutput: string | null;
      } | null = null;
      let totalRuntimeMs = 0;

      for (let i = 0; i < sampleCases.length; i += 1) {
        const tc = sampleCases[i]!;
        const t0 = performance.now();
        const res = await api.code.execute({
          language: languageApiMap[language],
          sourceCode: runnableSource,
          stdin: tc.input,
        });
        totalRuntimeMs += Math.round(performance.now() - t0);

        const actual = normalizeOutput(res.stdout);
        const expected = normalizeOutput(tc.expectedOutput);
        const passed = res.status.id === 3 && actual === expected;
        const statusDesc = res.status.id === 3 && !passed ? "Wrong Answer" : res.status.description;

        results.push({
          index: i + 1,
          input: tc.input,
          expectedOutput: expected,
          actualOutput: res.compileOutput || res.stderr || actual,
          passed,
          statusDescription: statusDesc,
          time: res.time,
        });

        if (!firstStatus5To12 && res.status.id >= 5 && res.status.id <= 12) {
          firstStatus5To12 = {
            statusId: res.status.id,
            statusDescription: res.status.description,
            stdout: res.stdout,
            stderr: res.stderr,
            compileOutput: res.compileOutput,
          };
        }

        if (res.status.id === 6) break;
      }

      const passedCount = results.filter((r) => r.passed).length;
      const allPassed = passedCount === sampleCases.length && results.length === sampleCases.length;
      const hasHardError = results.some(
        (r) => r.statusDescription !== "Accepted" && r.statusDescription !== "Wrong Answer",
      );
      const nextVerdict: Verdict = allPassed ? "accepted" : hasHardError ? "error" : "wrong_answer";

      setSampleResults(results);
      const firstFailIdx = results.findIndex((r) => !r.passed);
      setActiveResultCaseIdx(firstFailIdx >= 0 ? firstFailIdx : 0);
      setVerdict(nextVerdict);
      setStatusLabel(allPassed ? "Accepted" : results[firstFailIdx]?.statusDescription ?? "Wrong Answer");
      setExecutionTime(`${totalRuntimeMs} ms`);

      setSubmissions((prev) => [
        {
          id: `${Date.now()}-run`,
          mode: "run",
          language,
          statusDescription: allPassed ? "Accepted" : results[firstFailIdx]?.statusDescription ?? "Wrong Answer",
          passed: passedCount,
          total: sampleCases.length,
          runtimeMs: totalRuntimeMs,
          verdict: nextVerdict,
          createdAt: new Date().toLocaleTimeString(),
        },
        ...prev,
      ]);

      if (!allPassed && firstStatus5To12) {
        triggerAiFeedbackIfEligible(firstStatus5To12);
      }
    } catch (err) {
      setVerdict("error");
      setStatusLabel("Error");
      setConsoleOutput(err instanceof ApiError ? err.message : "Could not reach the execution service.");
    } finally {
      setActiveAction(null);
    }
  }

  async function handleSubmit() {
    if (!code.trim()) {
      setBottomTab("result");
      setVerdict("error");
      setStatusLabel("Error");
      setConsoleOutput("Write some code before submitting.");
      return;
    }

    if (totalJudgeCount === 0) {
      await handleRun();
      return;
    }

    setBottomTab("result");
    setActiveAction("submit");
    setVerdict("running");
    setStatusLabel(`Judging ${totalJudgeCount} testcases…`);
    setConsoleOutput("");
    setSampleResults([]);
    setBatchResult(null);
    setAiFeedback(null);
    setAiFeedbackError(null);
    setAiFeedbackLoading(false);

    try {
      const runnableSource = wrapSolutionForExecution(problem.slug, language, code);
      const res = await api.code.judge({
        problemSlug: problem.slug,
        language: languageApiMap[language],
        sourceCode: runnableSource,
      });

      const allPassed = res.status.id === 3 && res.passed === res.total;
      const nextVerdict: Verdict = allPassed
        ? "accepted"
        : res.status.id === 4
          ? "wrong_answer"
          : "error";

      setBatchResult(res);
      setVerdict(nextVerdict);
      setStatusLabel(res.status.description);
      setExecutionTime(`${res.runtimeMs} ms`);

      setSubmissions((prev) => [
        {
          id: `${Date.now()}-submit`,
          mode: "submit",
          language,
          statusDescription: res.status.description,
          passed: res.passed,
          total: res.total,
          runtimeMs: res.runtimeMs,
          verdict: nextVerdict,
          createdAt: new Date().toLocaleTimeString(),
        },
        ...prev,
      ]);

      if (allPassed) {
        markProblemSolved({ slug: problem.slug, title: problem.title });
        setSolved(true);
      } else if (res.status.id >= 5 && res.status.id <= 12) {
        triggerAiFeedbackIfEligible({
          statusId: res.status.id,
          statusDescription: res.status.description,
          stdout: res.stdout,
          stderr: res.stderr,
          compileOutput: res.compileOutput,
        });
      }
    } catch (err) {
      setVerdict("error");
      setStatusLabel("Error");
      setConsoleOutput(err instanceof ApiError ? err.message : "Could not reach the judge service.");
    } finally {
      setActiveAction(null);
    }
  }

  function handleBookmark() {
    const next = toggleProblemBookmark({
      slug: problem.slug,
      title: problem.title,
      difficulty: problem.difficulty,
      tags: problem.tags,
    });
    setBookmarked(next);
  }

  function handleMarkSolved() {
    markProblemSolved({ slug: problem.slug, title: problem.title });
    setSolved(true);
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  }

  const activeSampleCase =
    selectedCaseIdx < sampleCases.length ? sampleCases[selectedCaseIdx] : null;
  const activeResultSample =
    sampleResults.length > 0 ? sampleResults[activeResultCaseIdx] ?? sampleResults[0] : null;

  return (
    <div
      className={cn(
        "flex flex-col bg-zinc-50 dark:bg-[#09090b] xl:h-[calc(100vh-3.75rem)] xl:overflow-hidden",
        draggingAxis && "select-none",
      )}
    >
      {/* ─── LeetCode Top Action Bar ─── */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-[#101013]">
        {/* Left: Back + Prev/Next + Title */}
        <div className="flex min-w-0 items-center gap-1.5">
          <Link
            href="/problems"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          >
            <ArrowLeft className="size-3.5" />
            <span className="hidden sm:inline">Problem List</span>
          </Link>

          <div className="flex items-center overflow-hidden rounded-lg border border-zinc-200/80 dark:border-zinc-800">
            {prevProblem ? (
              <Link
                href={`/problems/${prevProblem.slug}`}
                title={`Previous: #${prevProblem.number} ${prevProblem.title}`}
                className="grid size-7 place-items-center text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <ChevronLeft className="size-3.5" />
              </Link>
            ) : (
              <span className="grid size-7 place-items-center text-zinc-300 dark:text-zinc-700">
                <ChevronLeft className="size-3.5" />
              </span>
            )}
            <span className="h-4 w-px bg-zinc-200 dark:bg-zinc-800" />
            {nextProblem ? (
              <Link
                href={`/problems/${nextProblem.slug}`}
                title={`Next: #${nextProblem.number} ${nextProblem.title}`}
                className="grid size-7 place-items-center text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <ChevronRight className="size-3.5" />
              </Link>
            ) : (
              <span className="grid size-7 place-items-center text-zinc-300 dark:text-zinc-700">
                <ChevronRight className="size-3.5" />
              </span>
            )}
          </div>

          <span className="ml-1 hidden truncate font-display text-xs font-semibold text-zinc-800 md:inline dark:text-zinc-200">
            #{problem.number}. {problem.title}
          </span>
          <span
            className={cn(
              "hidden rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold sm:inline-block",
              difficultyStyles[problem.difficulty],
            )}
          >
            {problem.difficulty}
          </span>
        </div>

        {/* Center: Run & Submit */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void handleRun()}
            disabled={verdict === "running"}
            className="h-8 gap-1.5 px-3 text-xs"
          >
            {verdict === "running" && activeAction === "run" ? (
              <LoaderCircle className="size-3.5 animate-spin" />
            ) : (
              <Play className="size-3.5 fill-current" />
            )}
            Run
          </Button>
          <Button
            size="sm"
            onClick={() => void handleSubmit()}
            disabled={verdict === "running"}
            className="h-8 gap-1.5 bg-emerald-600 px-3.5 text-xs text-white hover:bg-emerald-500 dark:bg-emerald-600 dark:text-white dark:hover:bg-emerald-500"
          >
            {verdict === "running" && activeAction === "submit" ? (
              <LoaderCircle className="size-3.5 animate-spin" />
            ) : (
              <Send className="size-3.5" />
            )}
            {totalJudgeCount > 0 ? `Submit (${totalJudgeCount})` : "Submit"}
          </Button>
        </div>

        {/* Right: Bookmark, Solved, AI Coach */}
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBookmark}
            title={bookmarked ? "Remove bookmark" : "Bookmark"}
            className="size-8"
          >
            {bookmarked ? (
              <BookmarkCheck className="size-4 text-amber-500" />
            ) : (
              <Bookmark className="size-4" />
            )}
          </Button>

          {!solved ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkSolved}
              className="hidden h-8 gap-1 text-xs text-zinc-600 hover:text-emerald-600 sm:inline-flex dark:text-zinc-400"
            >
              <CheckCircle2 className="size-3.5" /> Mark solved
            </Button>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="size-3" /> Solved
            </span>
          )}

          <Link
            href="/ai-coach"
            className="hidden items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 lg:inline-flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          >
            <Sparkles className="size-3 text-blue-500" /> Coach
          </Link>
        </div>
      </div>

      {/* ─── Split IDE Workspace ─── */}
      <div
        ref={containerRef}
        className="flex min-h-0 flex-1 flex-col gap-2 p-2 xl:flex-row xl:gap-0"
      >
        {/* Left Pane: Problem Description / Editorial / Submissions */}
        <div
          style={{ "--left-w": `${leftWidthPct}%` } as React.CSSProperties}
          className="flex min-h-[26rem] flex-col overflow-hidden rounded-xl border border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-[#101013] xl:h-full xl:w-[var(--left-w)] xl:shrink-0"
        >
          {/* Left Tab Bar */}
          <div className="flex items-center gap-1 border-b border-zinc-200/80 bg-zinc-50/70 px-2 py-1.5 dark:border-zinc-800 dark:bg-zinc-900/50">
            {(
              [
                { id: "description", label: "Description", icon: FileText },
                { id: "editorial", label: "Notes & Hints", icon: BookOpen },
                {
                  id: "submissions",
                  label: submissions.length ? `Submissions (${submissions.length})` : "Submissions",
                  icon: History,
                },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = leftTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLeftTab(id)}
                  className={cn(
                    "relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "text-zinc-950 dark:text-white"
                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="lc-left-tab"
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-subtle dark:bg-zinc-800"
                    />
                  )}
                  <Icon className="relative z-10 size-3.5" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Left Tab Content */}
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {leftTab === "description" && (
              <div className="space-y-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-display text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
                      {problem.number}. {problem.title}
                    </h1>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        "rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold",
                        difficultyStyles[problem.difficulty],
                      )}
                    >
                      {problem.difficulty}
                    </span>
                    {problem.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800/80 dark:text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-500 dark:bg-zinc-800/80 dark:text-zinc-400">
                      {problem.timeLimit} · {problem.memoryLimit}
                    </span>
                    {totalJudgeCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-medium text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-300">
                        <FlaskConical className="size-3" /> {totalJudgeCount} testcases
                      </span>
                    )}
                  </div>
                </div>

                <p className="whitespace-pre-line text-sm leading-7 text-zinc-700 dark:text-zinc-300">
                  {problem.description}
                </p>

                <div className="space-y-4">
                  {problem.examples.map((ex, i) => (
                    <div key={i} className="space-y-1.5">
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        Example {i + 1}:
                      </p>
                      <div className="border-l-2 border-zinc-200 pl-3.5 font-mono text-xs leading-6 dark:border-zinc-700">
                        <p>
                          <span className="font-semibold text-zinc-800 dark:text-zinc-200">Input: </span>
                          <span className="whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">{ex.input}</span>
                        </p>
                        <p>
                          <span className="font-semibold text-zinc-800 dark:text-zinc-200">Output: </span>
                          <span className="whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">{ex.output}</span>
                        </p>
                        {ex.explanation && (
                          <p className="font-sans text-zinc-500 dark:text-zinc-400">
                            <span className="font-semibold text-zinc-700 dark:text-zinc-300">Explanation: </span>
                            {ex.explanation}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {problem.constraints.length > 0 && (
                  <div>
                    <h2 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Constraints:</h2>
                    <ul className="mt-2 space-y-1.5">
                      {problem.constraints.map((c, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                          <span className="mt-1.5 size-1 shrink-0 rounded-full bg-zinc-400" />
                          <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                            {c}
                          </code>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {problem.hints.length > 0 && (
                  <div className="border-t border-zinc-200/80 pt-4 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setHintsShown((prev) => Math.min(prev + 1, problem.hints.length))}
                      className="flex items-center gap-2 text-xs font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-400"
                    >
                      <Lightbulb className="size-3.5" />
                      {hintsShown === 0
                        ? `Show Hint (${problem.hints.length} available)`
                        : hintsShown < problem.hints.length
                          ? `Show Next Hint (${hintsShown}/${problem.hints.length})`
                          : "All hints revealed"}
                    </button>
                    {hintsShown > 0 && (
                      <div className="mt-3 space-y-2">
                        {problem.hints.slice(0, hintsShown).map((hint, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-2 rounded-lg border border-blue-200/80 bg-blue-50/70 p-3 text-xs leading-5 text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-200"
                          >
                            <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-blue-500" />
                            {hint}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-zinc-200/80 pt-4 font-mono text-xs text-zinc-500 dark:border-zinc-800">
                  <span>Acceptance Rate: {problem.acceptance}%</span>
                  <span>Judge Suite: {totalJudgeCount > 0 ? `${totalJudgeCount} cases` : "Custom input"}</span>
                </div>
              </div>
            )}

            {leftTab === "editorial" && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-zinc-50">
                    Pattern &amp; Documentation Guides
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                    Review the core data structures and algorithms behind {problem.title}.
                  </p>
                  {relatedDocLinks.length > 0 ? (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {relatedDocLinks.map((doc) => (
                        <Link
                          key={doc.slug}
                          href={`/docs/${doc.slug}`}
                          className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 text-xs font-semibold text-zinc-800 transition hover:border-zinc-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200"
                        >
                          <span>{doc.label}</span>
                          <ArrowUpRight className="size-3.5 text-zinc-400" />
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-zinc-500">
                      Explore related lessons in <Link href="/docs/arrays" className="text-blue-600 underline">Documentation</Link>.
                    </p>
                  )}
                </div>

                {problem.hints.length > 0 && (
                  <div>
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      Key Takeaways &amp; Hints
                    </h3>
                    <div className="mt-2.5 space-y-2">
                      {problem.hints.map((hint, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3 text-xs leading-5 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-300"
                        >
                          <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">Hint {i + 1}: </span>
                          {hint}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {leftTab === "submissions" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50">
                    Session Submissions
                  </h2>
                  <span className="font-mono text-xs text-zinc-400">{submissions.length} runs</span>
                </div>
                {submissions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
                    <History className="mx-auto size-7 text-zinc-300 dark:text-zinc-700" />
                    <p className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      No submissions yet
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Click Run or Submit to test your code and log results here.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {submissions.map((sub) => (
                      <li
                        key={sub.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950/50"
                      >
                        <div>
                          <p
                            className={cn(
                              "font-semibold",
                              sub.verdict === "accepted"
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400",
                            )}
                          >
                            {sub.statusDescription}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                            {sub.mode.toUpperCase()} · {sub.passed}/{sub.total} passed · {sub.language}
                          </p>
                        </div>
                        <div className="text-right font-mono text-[11px] text-zinc-400">
                          {sub.runtimeMs !== null && <p className="text-zinc-700 dark:text-zinc-300">{sub.runtimeMs} ms</p>}
                          <p>{sub.createdAt}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Horizontal Resize Handle (Desktop) */}
        <div
          role="separator"
          aria-orientation="vertical"
          onPointerDown={() => setDraggingAxis("x")}
          className="hidden w-2 shrink-0 cursor-col-resize items-center justify-center xl:flex group"
        >
          <span className="h-10 w-1 rounded-full bg-zinc-300 transition-colors group-hover:bg-blue-500 dark:bg-zinc-700 dark:group-hover:bg-blue-400" />
        </div>

        {/* Right Pane: Code Editor (Top) + Testcase/Result Console (Bottom) */}
        <div
          ref={rightPaneRef}
          className="flex min-h-[34rem] min-w-0 flex-1 flex-col gap-2 xl:h-full xl:gap-0"
        >
          {/* Top: Monaco Code Editor */}
          <div
            style={{ "--editor-h": `${editorHeightPct}%` } as React.CSSProperties}
            className="flex min-h-[16rem] flex-col overflow-hidden rounded-xl border border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-[#101013] xl:h-[var(--editor-h)] xl:shrink-0"
          >
            <div className="flex items-center gap-2 border-b border-zinc-200/80 bg-zinc-50/70 px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="relative">
                <select
                  aria-label="Language"
                  value={language}
                  onChange={(e) => switchLanguage(e.target.value as PracticeLanguage)}
                  className="h-7 appearance-none rounded-lg border border-zinc-200 bg-white py-0.5 pl-2.5 pr-7 font-mono text-xs font-medium text-zinc-700 outline-none focus:border-blue-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
                >
                  {languageKeys.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1.5 size-3.5 text-zinc-400" />
              </div>

              <span className="hidden font-mono text-[11px] text-zinc-400 sm:inline">
                {PROBLEM_HARNESS_SPECS[problem.slug] ? "Logic only · Hidden judge driver" : "Logic only"}
              </span>

              <div className="ml-auto flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={copyCode} title="Copy code" className="size-7">
                  {copied ? <Check className="size-3.5 text-emerald-500" /> : <Clipboard className="size-3.5" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCode(problem.starterCode[language])}
                  title="Reset code"
                  className="size-7"
                >
                  <RotateCcw className="size-3.5" />
                </Button>
                <EditorAppearancePopover
                  preferences={editorPrefs}
                  onChange={updateEditorPrefs}
                  className="[&>button]:size-7"
                />
              </div>
            </div>

            <div className="min-h-0 flex-1">
              <Editor
                height="100%"
                language={monacoLanguageMap[language]}
                theme={editorPrefs.theme}
                beforeMount={handleBeforeMount}
                value={code}
                onChange={(v) => setCode(v ?? "")}
                options={{
                  automaticLayout: true,
                  fontSize: editorPrefs.fontSize,
                  fontFamily: resolvedFontFamily,
                  fontLigatures: editorPrefs.fontLigatures,
                  lineNumbers: "on",
                  minimap: { enabled: editorPrefs.minimap },
                  padding: { top: 12, bottom: 12 },
                  scrollBeyondLastLine: false,
                  smoothScrolling: true,
                  tabSize: 2,
                  wordWrap: editorPrefs.wordWrap,
                }}
              />
            </div>
          </div>

          {/* Vertical Resize Handle (Desktop) */}
          <div
            role="separator"
            aria-orientation="horizontal"
            onPointerDown={() => setDraggingAxis("y")}
            className="hidden h-2 shrink-0 cursor-row-resize items-center justify-center xl:flex group"
          >
            <span className="h-1 w-10 rounded-full bg-zinc-300 transition-colors group-hover:bg-blue-500 dark:bg-zinc-700 dark:group-hover:bg-blue-400" />
          </div>

          {/* Bottom: LeetCode Testcase / Test Result Panel */}
          <div className="flex min-h-[14rem] flex-1 flex-col overflow-hidden rounded-xl border border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-[#101013]">
            {/* Bottom Tab Bar */}
            <div className="flex items-center justify-between gap-2 border-b border-zinc-200/80 bg-zinc-50/70 px-2 py-1.5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: "testcase", label: "Testcase", icon: CheckSquare },
                    { id: "result", label: "Test Result", icon: Terminal },
                  ] as const
                ).map(({ id, label, icon: Icon }) => {
                  const active = bottomTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setBottomTab(id)}
                      className={cn(
                        "relative flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                        active
                          ? "text-zinc-950 dark:text-white"
                          : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="lc-bottom-tab"
                          transition={{ type: "spring", stiffness: 460, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-white shadow-subtle dark:bg-zinc-800"
                        />
                      )}
                      <Icon className="relative z-10 size-3.5" />
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </div>

              {executionTime && (
                <span className="px-2 font-mono text-[11px] text-zinc-400">
                  Runtime: {executionTime}
                </span>
              )}
            </div>

            {/* Bottom Tab Body */}
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {bottomTab === "testcase" ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {sampleCases.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedCaseIdx(idx)}
                        className={cn(
                          "rounded-lg border px-2.5 py-1 font-mono text-xs font-medium transition-colors",
                          selectedCaseIdx === idx
                            ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                            : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400",
                        )}
                      >
                        Case {idx + 1}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setSelectedCaseIdx(sampleCases.length)}
                      className={cn(
                        "rounded-lg border px-2.5 py-1 font-mono text-xs font-medium transition-colors",
                        selectedCaseIdx >= sampleCases.length
                          ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                          : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400",
                      )}
                    >
                      Custom
                    </button>
                  </div>

                  {activeSampleCase ? (
                    <div className="space-y-2.5">
                      <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                          stdin
                        </p>
                        <pre className="mt-1 overflow-x-auto rounded-lg border border-zinc-200/80 bg-zinc-50 p-2.5 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                          {activeSampleCase.input.trimEnd()}
                        </pre>
                      </div>
                      <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                          Expected Output
                        </p>
                        <pre className="mt-1 overflow-x-auto rounded-lg border border-zinc-200/80 bg-zinc-50 p-2.5 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                          {activeSampleCase.expectedOutput}
                        </pre>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="custom-stdin"
                        className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400"
                      >
                        Custom stdin
                      </label>
                      <textarea
                        id="custom-stdin"
                        value={customInput}
                        onChange={(e) => setCustomInput(e.target.value)}
                        spellCheck={false}
                        rows={4}
                        className="mt-1.5 w-full resize-y rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 font-mono text-xs text-zinc-900 outline-none focus:border-blue-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                        placeholder="Provide custom standard input…"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  {verdict === "idle" ? (
                    <motion.div
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex h-full min-h-[8rem] flex-col items-center justify-center text-center text-xs text-zinc-500"
                    >
                      <ListChecks className="size-6 text-zinc-300 dark:text-zinc-700" />
                      <p className="mt-2">You must run your code first.</p>
                    </motion.div>
                  ) : verdict === "running" ? (
                    <motion.div
                      key="running"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex h-full min-h-[8rem] items-center justify-center gap-2 text-xs font-medium text-zinc-500"
                    >
                      <LoaderCircle className="size-4 animate-spin text-blue-500" />
                      <span>{statusLabel ?? "Compiling and running…"}</span>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="done"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      {/* Prominent Verdict Header */}
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <h3
                            className={cn(
                              "font-display text-lg font-bold",
                              verdict === "accepted"
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400",
                            )}
                          >
                            {statusLabel ?? (verdict === "accepted" ? "Accepted" : "Error")}
                          </h3>
                          {batchResult && (
                            <span className="font-mono text-xs text-zinc-500">
                              {batchResult.passed} / {batchResult.total} testcases passed
                            </span>
                          )}
                        </div>
                        {executionTime && (
                          <span className="font-mono text-xs text-zinc-500">
                            Runtime: <strong className="text-zinc-800 dark:text-zinc-200">{executionTime}</strong>
                          </span>
                        )}
                      </div>

                      {/* Batch 500-case Judge Output */}
                      {batchResult && batchResult.status.id === 3 && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/25 dark:text-emerald-200">
                          <div className="flex items-center gap-2 font-semibold">
                            <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                            Passed all {batchResult.total} testcases in {batchResult.runtimeMs} ms.
                          </div>
                        </div>
                      )}

                      {batchResult && batchResult.status.id !== 3 && (
                        <div className="space-y-3">
                          {batchResult.compileOutput || batchResult.stderr ? (
                            <pre className="overflow-x-auto rounded-xl border border-rose-200 bg-rose-50 p-3 font-mono text-xs leading-5 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
                              {batchResult.compileOutput || batchResult.stderr}
                            </pre>
                          ) : null}
                          {batchResult.firstFailure && (
                            <div className="space-y-2 rounded-xl border border-rose-200/80 bg-rose-50/50 p-3 text-xs dark:border-rose-900/60 dark:bg-rose-950/20">
                              <p className="flex items-center gap-1.5 font-semibold text-rose-700 dark:text-rose-300">
                                <XCircle className="size-3.5" />
                                Failed at Testcase #{batchResult.firstFailure.index} / {batchResult.total}
                                {batchResult.firstFailure.isHidden ? " (Hidden)" : ""}
                              </p>
                              {!batchResult.firstFailure.isHidden && (
                                <div className="space-y-1.5 font-mono text-[11px]">
                                  {batchResult.firstFailure.input !== undefined && (
                                    <div>
                                      <span className="text-zinc-500">Input: </span>
                                      <pre className="mt-0.5 rounded bg-white p-2 text-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                                        {batchResult.firstFailure.input.trimEnd()}
                                      </pre>
                                    </div>
                                  )}
                                  {batchResult.firstFailure.actualOutput !== undefined && (
                                    <div>
                                      <span className="text-zinc-500">Output: </span>
                                      <pre className="mt-0.5 rounded bg-white p-2 text-rose-700 dark:bg-zinc-950 dark:text-rose-300">
                                        {batchResult.firstFailure.actualOutput || "(empty)"}
                                      </pre>
                                    </div>
                                  )}
                                  {batchResult.firstFailure.expectedOutput !== undefined && (
                                    <div>
                                      <span className="text-zinc-500">Expected: </span>
                                      <pre className="mt-0.5 rounded bg-white p-2 text-emerald-700 dark:bg-zinc-950 dark:text-emerald-300">
                                        {batchResult.firstFailure.expectedOutput}
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Sample Cases Output */}
                      {sampleResults.length > 0 && (
                        <div className="space-y-3">
                          <div className="flex flex-wrap gap-1.5">
                            {sampleResults.map((sr, idx) => (
                              <button
                                key={sr.index}
                                type="button"
                                onClick={() => setActiveResultCaseIdx(idx)}
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-medium transition-colors",
                                  activeResultCaseIdx === idx
                                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                                    : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300",
                                )}
                              >
                                <span
                                  className={cn(
                                    "size-1.5 rounded-full",
                                    sr.passed ? "bg-emerald-500" : "bg-rose-500",
                                  )}
                                />
                                Case {sr.index}
                              </button>
                            ))}
                          </div>

                          {activeResultSample && (
                            <div className="space-y-2 font-mono text-xs">
                              <div>
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                                  Input
                                </p>
                                <pre className="mt-1 overflow-x-auto rounded-lg border border-zinc-200/80 bg-zinc-50 p-2.5 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                                  {activeResultSample.input.trimEnd()}
                                </pre>
                              </div>
                              <div>
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                                  Output
                                </p>
                                <pre
                                  className={cn(
                                    "mt-1 overflow-x-auto rounded-lg border p-2.5",
                                    activeResultSample.passed
                                      ? "border-zinc-200/80 bg-zinc-50 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
                                      : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/25 dark:text-rose-200",
                                  )}
                                >
                                  {activeResultSample.actualOutput || "(empty)"}
                                </pre>
                              </div>
                              <div>
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                                  Expected
                                </p>
                                <pre className="mt-1 overflow-x-auto rounded-lg border border-zinc-200/80 bg-zinc-50 p-2.5 text-emerald-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-emerald-300">
                                  {activeResultSample.expectedOutput}
                                </pre>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Custom / Raw Console Output */}
                      {consoleOutput && (
                        <pre
                          className={cn(
                            "overflow-x-auto rounded-xl border p-3 font-mono text-xs leading-6",
                            verdict === "error" || verdict === "wrong_answer"
                              ? "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/25 dark:text-rose-200"
                              : "border-zinc-800 bg-zinc-950 text-zinc-100",
                          )}
                        >
                          {consoleOutput}
                        </pre>
                      )}

                      {/* Automatic AI Feedback */}
                      {(aiFeedbackLoading || aiFeedback || aiFeedbackError) && (
                        <div
                          className="rounded-xl border border-blue-200/80 bg-blue-50/60 p-3.5 dark:border-blue-900/60 dark:bg-blue-950/25"
                          aria-live="polite"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                              <Sparkles className="size-3.5" /> AI feedback
                            </span>
                            {aiFeedback?.note && (
                              <Link
                                href="/ai-coach"
                                className="text-xs font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900 dark:text-blue-300"
                              >
                                Saved to notes
                              </Link>
                            )}
                          </div>
                          {aiFeedbackLoading && (
                            <p className="mt-2 flex items-center gap-2 text-xs text-blue-700 dark:text-blue-300">
                              <LoaderCircle className="size-3.5 animate-spin" /> Analyzing failure and checking related notes…
                            </p>
                          )}
                          {aiFeedbackError && (
                            <p className="mt-2 text-xs text-rose-700 dark:text-rose-300">{aiFeedbackError}</p>
                          )}
                          {aiFeedback && (
                            <div className="mt-2 space-y-2.5">
                              <p className="whitespace-pre-wrap text-xs leading-6 text-zinc-800 dark:text-zinc-200">
                                {aiFeedback.hint}
                              </p>
                              {aiFeedback.sources.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {aiFeedback.sources.map((source) => (
                                    <Link
                                      key={`${source.slug}-${source.heading}-${source.index ?? 0}`}
                                      href={source.url}
                                      className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-white px-2 py-1 text-[11px] font-medium text-blue-700 transition hover:bg-blue-50 dark:border-blue-800/70 dark:bg-zinc-900 dark:text-blue-300"
                                    >
                                      {source.title}: {source.heading}
                                      <ArrowUpRight className="size-3" />
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
